import { STORAGE_KEY } from '../types.js';

const BACKUP_STORAGE_KEY = `${STORAGE_KEY}_backup`;

function parseStoredValue(value) {
  if (!value) return null;
  const data = JSON.parse(value);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (!Array.isArray(data.daily) || !Array.isArray(data.longterm)) return null;
  return data;
}

export function loadFromStorage() {
  let primary = null;
  try {
    primary = parseStoredValue(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    console.warn('[Storage] Failed to load data:', e);
  }
  if (primary) return primary;

  try {
    return parseStoredValue(localStorage.getItem(BACKUP_STORAGE_KEY));
  } catch (backupError) {
    console.warn('[Storage] Failed to load backup:', backupError);
    return null;
  }
}

export function saveToStorage(data) {
  try {
    const serialized = JSON.stringify(data);
    const previous = localStorage.getItem(STORAGE_KEY);
    if (previous && previous !== serialized) {
      localStorage.setItem(BACKUP_STORAGE_KEY, previous);
    }
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch (e) {
    console.warn('[Storage] Failed to save data:', e);
  }
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}
