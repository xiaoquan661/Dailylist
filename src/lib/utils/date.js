const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Format a Date as YYYY-MM-DD in the device's local timezone.
 */
export function toLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getToday(date = new Date()) {
  return toLocalDateKey(date);
}

/**
 * Parse a YYYY-MM-DD value as local noon. Noon avoids DST transitions around
 * midnight while keeping date-only comparisons timezone-safe.
 */
export function parseLocalDate(dateKey) {
  const match = DATE_KEY_PATTERN.exec(dateKey || '');
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function isDateInRange(dateKey, startDateKey, endDateKey) {
  const date = parseLocalDate(dateKey);
  const start = parseLocalDate(startDateKey);
  const end = parseLocalDate(endDateKey);
  if (!date || !start || !end) return false;
  return date >= start && date <= end;
}

export function calculateDateRangeDays(startDateKey, endDateKey) {
  const start = parseLocalDate(startDateKey);
  const end = parseLocalDate(endDateKey);
  if (!start || !end) return 0;

  const first = start <= end ? start : end;
  const last = start <= end ? end : start;
  let days = 1;
  const cursor = new Date(first);
  while (cursor < last) {
    cursor.setDate(cursor.getDate() + 1);
    days += 1;
  }
  return days;
}
