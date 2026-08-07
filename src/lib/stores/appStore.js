import { writable, derived } from 'svelte/store';
import { loadFromStorage, saveToStorage, generateId } from '../utils/storage.js';
import {
  calculateDateRangeDays,
  getToday,
  isDateInRange,
  toLocalDateKey
} from '../utils/date.js';

const CURRENT_SCHEMA_VERSION = 1;

// ==================== 路径操作辅助函数 ====================

// 根据路径获取节点
function getNodeByPath(subGoals, path) {
  if (!path || path.length === 0) return null;
  const [first, ...rest] = path;
  const child = subGoals.find(c => c.id === first);
  if (!child) return null;
  if (rest.length === 0) return child;
  return getNodeByPath(child.children || [], rest);
}

// 根据路径设置节点
function setNodeByPath(subGoals, path, updater) {
  if (!path || path.length === 0) return subGoals;
  const [first, ...rest] = path;
  return subGoals.map(child => {
    if (child.id !== first) return child;
    if (rest.length === 0) {
      return updater(child);
    }
    return {
      ...child,
      children: setNodeByPath(child.children || [], rest, updater)
    };
  });
}

// 根据路径删除节点（级联删除）
function deleteNodeByPath(subGoals, path) {
  if (!path || path.length === 0) return subGoals;
  const [first, ...rest] = path;

  // 如果还有路径，递归处理
  if (rest.length > 0) {
    return subGoals.map(child => {
      if (child.id !== first) return child;
      return {
        ...child,
        children: deleteNodeByPath(child.children || [], rest)
      };
    });
  }

  // 到达最终节点，执行删除
  return subGoals.filter(child => child.id !== first);
}

// 级联完成/取消完成节点
function cascadeCompleteNode(node, completed) {
  let updated = { ...node, completed };
  if (updated.children) {
    updated.children = updated.children.map(child =>
      cascadeCompleteNode(child, completed)
    );
  }
  return updated;
}

// 更新任务完成状态（递归更新所有子节点的完成状态）
function updateTaskCompletion(task) {
  if (!task.subGoals || task.subGoals.length === 0) {
    return { ...task, completed: false, completedAt: task.completedAt || null };
  }

  // 递归更新所有子节点的 completed 字段
  function updateSubGoalCompletion(node) {
    const children = node.children || [];
    let updatedChildren;
    if (children.length === 0) {
      updatedChildren = [];
    } else {
      updatedChildren = children.map(child => updateSubGoalCompletion(child));
    }

    const computedCompleted = updatedChildren.length === 0
      ? node.completed
      : updatedChildren.every(c => c.completed);

    return {
      ...node,
      children: updatedChildren,
      completed: computedCompleted
    };
  }

  const updatedSubGoals = task.subGoals.map(sg => updateSubGoalCompletion(sg));
  const allCompleted = updatedSubGoals.every(sg => sg.completed);

  return {
    ...task,
    subGoals: updatedSubGoals,
    completed: allCompleted,
    completedAt: allCompleted ? new Date().toISOString() : (task.completed ? null : task.completedAt)
  };
}

export function createAppStore(sourceData = loadFromStorage()) {
  const defaultData = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    daily: [],
    longterm: [],
    lastVisitDate: getToday(),
    ui: {
      currentTab: 'daily',
      completedCollapsed: false
    }
  };

  // 递归迁移旧数据：为所有子目标添加 children 和 dateRange 字段
  function migrateSubGoals(subGoals) {
    if (!subGoals || !Array.isArray(subGoals)) return [];
    return subGoals.map(sg => ({
      ...sg,
      completed: sg.completed || false,
      completedToday: sg.completedToday || false,
      children: migrateSubGoals(sg.children),
      dateRange: sg.dateRange || null
    }));
  }

  // 递归重置 completedToday 为 false（新的一天）
  function resetCompletedToday(subGoals) {
    if (!subGoals || !Array.isArray(subGoals)) return [];
    return subGoals.map(sg => ({
      ...sg,
      completedToday: false,
      children: resetCompletedToday(sg.children || [])
    }));
  }

  // 迁移旧数据
  function getTaskDateKey(task) {
    if (task.dateKey) return task.dateKey;
    const createdAt = new Date(task.createdAt);
    return Number.isNaN(createdAt.getTime()) ? getToday() : toLocalDateKey(createdAt);
  }

  function migrateData(data) {
    if (!data) return data;
    return {
      ...data,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      daily: (data.daily || []).map(task => ({
        ...task,
        dateKey: getTaskDateKey(task)
      })),
      longterm: (data.longterm || []).map(task => ({
        ...task,
        subGoals: migrateSubGoals(task.subGoals)
      }))
    };
  }

  function rolloverData(data) {
    const today = getToday();
    if (data.lastVisitDate === today) return data;

    return {
      ...data,
      daily: data.daily.map(task => ({
        ...task,
        isYesterday: !task.completed && task.dateKey < today
      })),
      longterm: data.longterm.map(task => ({
        ...task,
        subGoals: resetCompletedToday(task.subGoals || [])
      })),
      lastVisitDate: today
    };
  }

  function prepareData(data) {
    const merged = {
      ...defaultData,
      ...(data || {}),
      lastVisitDate: data?.lastVisitDate || '',
      ui: { ...defaultData.ui, ...(data?.ui || {}) }
    };
    return rolloverData(migrateData(merged));
  }

  const initial = prepareData(sourceData);

  const { subscribe, set, update } = writable(initial);

  subscribe(value => {
    saveToStorage(value);
  });

  return {
    subscribe,

    rolloverDay() {
      update(state => rolloverData(state));
    },

    addDailyTask(text) {
      update(state => {
        const newTask = {
          id: generateId(),
          text: text.trim(),
          completed: false,
          createdAt: new Date().toISOString(),
          dateKey: getToday(),
          isYesterday: false
        };
        return {
          ...state,
          daily: [newTask, ...state.daily]
        };
      });
    },

    toggleDailyTask(id) {
      update(state => {
        const daily = state.daily.map(task => {
          if (task.id === id) {
            return { ...task, completed: !task.completed };
          }
          return task;
        });
        return { ...state, daily };
      });
    },

    updateDailyTask(id, text) {
      update(state => {
        const daily = state.daily.map(task => {
          if (task.id === id) {
            return { ...task, text };
          }
          return task;
        });
        return { ...state, daily };
      });
    },

    moveDailyTask(id, direction) {
      update(state => {
        const tasks = [...state.daily];
        const idx = tasks.findIndex(t => t.id === id);
        if (idx === -1) return state;

        const newIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (newIdx < 0 || newIdx >= tasks.length) return state;

        [tasks[idx], tasks[newIdx]] = [tasks[newIdx], tasks[idx]];
        return { ...state, daily: tasks };
      });
    },

    deleteDailyTask(id) {
      update(state => {
        return {
          ...state,
          daily: state.daily.filter(task => task.id !== id)
        };
      });
    },

    clearCompletedDaily() {
      update(state => {
        return {
          ...state,
          daily: state.daily.filter(task => !task.completed)
        };
      });
    },

    // Move yesterday's task to today
    moveToToday(id) {
      update(state => {
        const daily = state.daily.map(task => {
          if (task.id === id) {
            return {
              ...task,
              isYesterday: false,
              createdAt: new Date().toISOString(),
              dateKey: getToday()
            };
          }
          return task;
        });
        return { ...state, daily };
      });
    },

    // Move all yesterday tasks to today
    moveAllToToday() {
      update(state => {
        const daily = state.daily.map(task => {
          if (task.isYesterday) {
            return {
              ...task,
              isYesterday: false,
              createdAt: new Date().toISOString(),
              dateKey: getToday()
            };
          }
          return task;
        });
        return { ...state, daily };
      });
    },

    // Clear all yesterday tasks
    clearYesterday() {
      update(state => {
        return {
          ...state,
          daily: state.daily.filter(task => !task.isYesterday)
        };
      });
    },

    // Longterm task methods
    addLongtermTask(text, startDate, endDate, subGoals = [], priority = null, notes = null) {
      update(state => {
        const processedSubGoals = (subGoals || []).map(sg => {
          const text = typeof sg === 'string' ? sg.trim() : (sg.text || '').trim();
          return text ? {
            id: generateId(),
            text,
            completed: false,
            children: []
          } : null;
        }).filter(Boolean);

        const newTask = {
          id: generateId(),
          text: text.trim(),
          completed: false,
          startDate: startDate || null,
          endDate: endDate || null,
          completedAt: null,
          createdAt: new Date().toISOString(),
          subGoals: processedSubGoals,
          priority: priority || null,
          notes: notes || null
        };
        return {
          ...state,
          longterm: [newTask, ...state.longterm]
        };
      });
    },

    toggleLongtermTask(id) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id === id) {
            const completed = !task.completed;
            const subGoals = completed
              ? task.subGoals.map(sg => cascadeCompleteNode(sg, true))
              : task.subGoals.map(sg => cascadeCompleteNode(sg, false));
            return {
              ...task,
              completed,
              completedAt: completed ? new Date().toISOString() : null,
              subGoals
            };
          }
          return task;
        });
        return { ...state, longterm };
      });
    },

    updateLongtermTask(id, text, startDate, endDate, priority, notes) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id === id) {
            return {
              ...task,
              text,
              startDate: startDate || null,
              endDate: endDate || null,
              priority: priority !== undefined ? priority : task.priority,
              notes: notes !== undefined ? notes : task.notes
            };
          }
          return task;
        });
        return { ...state, longterm };
      });
    },

    deleteLongtermTask(id) {
      update(state => {
        return {
          ...state,
          longterm: state.longterm.filter(task => task.id !== id)
        };
      });
    },

    // ==================== SubGoal 操作方法 ====================

    // 添加子目标（path 为空则在根添加，否则在指定路径添加）
    addSubGoal(taskId, text, path = []) {
      const newId = generateId();
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const newSubGoal = {
            id: newId,
            text: text.trim(),
            completed: false,
            children: []
          };

          let subGoals;
          if (path.length === 0) {
            subGoals = [...(task.subGoals || []), newSubGoal];
          } else {
            subGoals = setNodeByPath(task.subGoals || [], path, node => ({
              ...node,
              children: [...(node.children || []), newSubGoal]
            }));
          }

          return { ...task, subGoals };
        });
        return { ...state, longterm };
      });
      return newId;
    },

    // 切换子目标完成状态
    // 对于带有日期区间的二级子目标：
    //   - 点击完成只增加进度（completedDays++），只有进度满了才算完成
    //   - 点击取消如果今天增加过进度则减少进度
    toggleSubGoal(taskId, path) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const targetNode = getNodeByPath(task.subGoals || [], path);
          if (!targetNode) return task;

          const hasDateRange = targetNode.dateRange && targetNode.dateRange.totalDays > 0;

          let subGoals = task.subGoals ? [...task.subGoals] : [];

          // 情况1：带有日期区间的二级子目标
          if (hasDateRange) {
            const currentCompleted = targetNode.dateRange.completedDays || 0;
            const totalDays = targetNode.dateRange.totalDays;
            const lastIncremented = targetNode.dateRange.lastIncrementedDate;
            const today = getToday();

            // 判断是增加进度还是减少进度：
            // 如果今天已经增加过进度，则此次是取消操作
            // 如果今天没有增加过进度且未完成，则此次是增加进度操作
            const alreadyIncrementedToday = lastIncremented === today;

            if (alreadyIncrementedToday) {
              // 取消操作：减少进度，completedToday变为false
              if (currentCompleted > 0) {
                subGoals = setNodeByPath(subGoals, path, node => ({
                  ...node,
                  completedToday: false,
                  completed: false,
                  dateRange: {
                    ...node.dateRange,
                    completedDays: currentCompleted - 1,
                    lastIncrementedDate: null
                  }
                }));
              }
            } else {
              // 增加进度操作，completedToday变为true
              const newCompletedDays = currentCompleted + 1;
              const isFullyCompleted = newCompletedDays >= totalDays;
              subGoals = setNodeByPath(subGoals, path, node => ({
                ...node,
                completedToday: true,
                completed: isFullyCompleted,
                dateRange: {
                  ...node.dateRange,
                  completedDays: newCompletedDays,
                  lastIncrementedDate: today
                }
              }));
            }
          } else {
            // 情况2：普通子目标（无日期区间）
            const isCompleting = !targetNode.completed;
            if (isCompleting) {
              subGoals = setNodeByPath(subGoals, path, node =>
                cascadeCompleteNode(node, true)
              );
            } else {
              subGoals = setNodeByPath(subGoals, path, node =>
                cascadeCompleteNode(node, false)
              );
            }
          }

          const updatedTask = { ...task, subGoals };
          return updateTaskCompletion(updatedTask);
        });
        return { ...state, longterm };
      });
    },

    // 删除子目标（级联删除所有子节点）
    deleteSubGoal(taskId, path) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const subGoals = deleteNodeByPath(task.subGoals || [], path);
          const updatedTask = { ...task, subGoals };
          return updateTaskCompletion(updatedTask);
        });
        return { ...state, longterm };
      });
    },

    // 更新子目标文本
    updateSubGoal(taskId, path, text) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const subGoals = setNodeByPath(task.subGoals || [], path, node => ({
            ...node,
            text: text.trim()
          }));

          return { ...task, subGoals };
        });
        return { ...state, longterm };
      });
    },

    // ==================== 二级子目标日期区间操作方法 ====================

    // 为二级子目标设置日期区间
    addDateRangeToSubGoal(taskId, path, startDate, endDate) {
      update(state => {
        // 确保开始日期不晚于结束日期
        if (new Date(startDate) > new Date(endDate)) {
          [startDate, endDate] = [endDate, startDate];
        }

        const totalDays = calculateDateRangeDays(startDate, endDate);

        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const subGoals = setNodeByPath(task.subGoals || [], path, node => ({
            ...node,
            completedToday: false,
            dateRange: {
              startDate,
              endDate,
              totalDays,
              completedDays: node.dateRange?.completedDays || 0
            }
          }));

          const updatedTask = { ...task, subGoals };
          return updateTaskCompletion(updatedTask);
        });

        return { ...state, longterm };
      });
    },

    // 移除二级子目标的日期区间
    removeDateRangeFromSubGoal(taskId, path) {
      update(state => {
        const longterm = state.longterm.map(task => {
          if (task.id !== taskId) return task;

          const subGoals = setNodeByPath(task.subGoals || [], path, node => ({
            ...node,
            dateRange: null
          }));

          const updatedTask = { ...task, subGoals };
          return updateTaskCompletion(updatedTask);
        });

        return { ...state, longterm };
      });
    },

    setCurrentTab(tab) {
      update(state => {
        return {
          ...state,
          ui: { ...state.ui, currentTab: tab }
        };
      });
    },

    toggleCompletedCollapsed() {
      update(state => ({
        ...state,
        ui: {
          ...state.ui,
          completedCollapsed: !state.ui.completedCollapsed
        }
      }));
    }
  };
}

export const appStore = createAppStore();

export const dailyTasks = derived(appStore, $state =>
  $state.daily.filter(t => !t.completed && !t.isYesterday)
);

export const completedTasks = derived(appStore, $state =>
  $state.daily.filter(t => t.completed)
);

export const yesterdayTasks = derived(appStore, $state =>
  $state.daily.filter(t => !t.completed && t.isYesterday)
);

// Longterm tasks
export const longtermTasks = derived(appStore, $state =>
  $state.longterm.filter(t => !t.completed)
);

export const completedLongtermTasks = derived(appStore, $state =>
  $state.longterm.filter(t => t.completed)
);

// 提取今日相关的二级子目标（带父任务信息），用于在每日视图中显示
export const todaySubGoals = derived(appStore, $state => {
  const today = getToday();
  const result = [];

  for (const task of $state.longterm) {
    if (!task.subGoals || task.subGoals.length === 0) continue;

    for (const level1 of task.subGoals) {
      if (!level1.children) continue;

      for (const level2 of level1.children) {
        if (level2.dateRange && level2.dateRange.startDate && level2.dateRange.endDate) {
          if (isDateInRange(today, level2.dateRange.startDate, level2.dateRange.endDate)) {
            // 找到了今天相关的二级子目标
            result.push({
              // 二级子目标的信息
              subGoal: level2,
              // 父任务信息（用于显示标签）
              parentTask: {
                id: task.id,
                text: task.text
              },
              // 一级子目标信息
              level1SubGoal: {
                id: level1.id,
                text: level1.text
              },
              // 路径：[一级子目标id, 二级子目标id]
              path: [level1.id, level2.id],
              // 任务id
              taskId: task.id
            });
          }
        }
      }
    }
  }

  return result;
});
