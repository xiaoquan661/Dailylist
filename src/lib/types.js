/**
 * @typedef {Object} SubGoalDateRange
 * @property {string} startDate - 开始日期 "YYYY-MM-DD"
 * @property {string} endDate - 结束日期 "YYYY-MM-DD"
 * @property {number} totalDays - 区间总天数
 * @property {number} completedDays - 已完成天数
 */

/**
 * @typedef {Object} SubGoalSource
 * @property {string} taskId - 长期任务 ID
 * @property {string[]} path - 子目标路径
 * @property {string} text - 子目标文本
 */

/**
 * @typedef {Object} DailyTask
 * @property {string} id
 * @property {string} text
 * @property {boolean} completed
 * @property {string} createdAt
 * @property {boolean} [isYesterday]
 * @property {SubGoalSource} [sourceSubGoal] - 来源子目标（可选）
 */

/**
 * @typedef {Object} SubGoal
 * @property {string} id
 * @property {string} text
 * @property {boolean} completed
 * @property {SubGoal[]} [children]
 * @property {SubGoalDateRange} [dateRange] - 仅二级子目标使用
 */

/**
 * @typedef {Object} LongtermTask
 * @property {string} id
 * @property {string} text
 * @property {boolean} completed
 * @property {string|null} startDate
 * @property {string|null} endDate
 * @property {string|null} completedAt
 * @property {string} createdAt
 * @property {SubGoal[]} subGoals
 * @property {'high'|'medium'|'low'|null} priority
 * @property {string|null} notes
 */

/**
 * @typedef {Object} AppData
 * @property {DailyTask[]} daily
 * @property {LongtermTask[]} longterm
 * @property {string} lastVisitDate
 * @property {number} weeklyCompleted
 * @property {Object} ui
 * @property {'daily'|'longterm'} ui.currentTab
 * @property {'table'|'calendar'} ui.currentLongtermView
 * @property {boolean} ui.completedCollapsed
 */

export const STORAGE_KEY = 'dailylist_data';
