import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDateRangeDays,
  isDateInRange,
  parseLocalDate,
  toLocalDateKey
} from '../src/lib/utils/date.js';

test('formats dates using local calendar fields', () => {
  assert.equal(toLocalDateKey(new Date(2026, 7, 7, 0, 30)), '2026-08-07');
});

test('parses only real date keys', () => {
  assert.equal(toLocalDateKey(parseLocalDate('2024-02-29')), '2024-02-29');
  assert.equal(parseLocalDate('2025-02-29'), null);
  assert.equal(parseLocalDate('08/07/2026'), null);
});

test('counts inclusive date ranges in either direction', () => {
  assert.equal(calculateDateRangeDays('2026-08-07', '2026-08-07'), 1);
  assert.equal(calculateDateRangeDays('2026-02-28', '2026-03-02'), 3);
  assert.equal(calculateDateRangeDays('2026-03-02', '2026-02-28'), 3);
  assert.equal(calculateDateRangeDays('invalid', '2026-03-02'), 0);
});

test('checks inclusive ranges and rejects invalid values', () => {
  assert.equal(isDateInRange('2026-08-07', '2026-08-07', '2026-08-09'), true);
  assert.equal(isDateInRange('2026-08-10', '2026-08-07', '2026-08-09'), false);
  assert.equal(isDateInRange('invalid', '2026-08-07', '2026-08-09'), false);
});
