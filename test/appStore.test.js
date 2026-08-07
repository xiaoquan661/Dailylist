import test from 'node:test';
import assert from 'node:assert/strict';
import { get } from 'svelte/store';

class MemoryStorage {
  constructor() {
    this.values = new Map();
  }

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

globalThis.localStorage = new MemoryStorage();
const { createAppStore } = await import('../src/lib/stores/appStore.js');

test('migrates legacy task data and carries old unfinished tasks forward', () => {
  const appStore = createAppStore({
    daily: [{
      id: 'daily-old',
      text: '旧任务',
      completed: false,
      createdAt: '2000-01-02T12:00:00.000Z'
    }],
    longterm: []
  });

  const state = get(appStore);
  assert.equal(state.schemaVersion, 1);
  assert.match(state.daily[0].dateKey, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(state.daily[0].isYesterday, true);
  assert.equal(state.ui.currentTab, 'daily');
});

test('completes a one-day ranged subgoal and its parent task', () => {
  const appStore = createAppStore({
    daily: [],
    longterm: [{
      id: 'task-1',
      text: '长期目标',
      completed: false,
      subGoals: [{
        id: 'level-1',
        text: '阶段',
        completed: false,
        children: [{
          id: 'level-2',
          text: '今日行动',
          completed: false,
          dateRange: {
            startDate: '2000-01-01',
            endDate: '2099-12-31',
            totalDays: 1,
            completedDays: 0
          },
          children: []
        }]
      }]
    }]
  });

  appStore.toggleSubGoal('task-1', ['level-1', 'level-2']);
  const task = get(appStore).longterm[0];
  const action = task.subGoals[0].children[0];
  assert.equal(action.completedToday, true);
  assert.equal(action.completed, true);
  assert.equal(action.dateRange.completedDays, 1);
  assert.equal(task.completed, true);
});
