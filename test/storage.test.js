import test from 'node:test';
import assert from 'node:assert/strict';
import { STORAGE_KEY } from '../src/lib/types.js';
import { loadFromStorage, saveToStorage } from '../src/lib/utils/storage.js';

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

test('saves immediately and recovers the previous valid version', () => {
  globalThis.localStorage = new MemoryStorage();
  const first = { daily: [], longterm: [] };
  const second = { daily: [{ id: '1', text: '任务' }], longterm: [] };

  saveToStorage(first);
  saveToStorage(second);
  assert.deepEqual(loadFromStorage(), second);

  localStorage.setItem(STORAGE_KEY, '{corrupted');
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    assert.deepEqual(loadFromStorage(), first);
  } finally {
    console.warn = originalWarn;
  }
  delete globalThis.localStorage;
});
