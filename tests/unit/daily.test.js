'use strict';
/**
 * Unit guards for the Daily Challenge date and selection rules.
 *
 * These checks do not need a running server. They exercise the server-side
 * Asia/Kolkata date key, date validation, streak calculation and the persisted
 * five-question selection contract against the local verified bank.
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const daily = require('../../backend/src/daily');

const {
  indianDateKey,
  validDateKey,
  addDays,
  selectDailyQuestions,
  dailyStreak,
} = daily.__test;

test('the daily date switches at midnight Asia/Kolkata, not UTC', () => {
  assert.equal(indianDateKey(new Date('2026-11-11T18:29:59.999Z')), '2026-11-11');
  assert.equal(indianDateKey(new Date('2026-11-11T18:30:00.000Z')), '2026-11-12');
  assert.equal(indianDateKey(new Date('2026-01-01T00:00:00.000Z')), '2026-01-01');
  assert.equal(indianDateKey(new Date('2025-12-31T18:30:00.000Z')), '2026-01-01');
});

test('date keys reject impossible and malformed dates', () => {
  assert.equal(validDateKey('2024-02-29'), true);
  assert.equal(validDateKey('2026-11-12'), true);
  assert.equal(validDateKey('2023-02-29'), false);
  assert.equal(validDateKey('2026-02-30'), false);
  assert.equal(validDateKey('2026-13-01'), false);
  assert.equal(validDateKey('12-11-2026'), false);
  assert.equal(validDateKey(''), false);
});

test('date arithmetic crosses months, leap days and years', () => {
  assert.equal(addDays('2026-11-12', 1), '2026-11-13');
  assert.equal(addDays('2026-11-01', -1), '2026-10-31');
  assert.equal(addDays('2024-02-28', 1), '2024-02-29');
  assert.equal(addDays('2023-02-28', 1), '2023-03-01');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('a daily streak counts consecutive completed dates from today or yesterday', () => {
  const history = [
    { date: '2026-11-12', completed: true },
    { date: '2026-11-11', completed: true },
    { date: '2026-11-10', completed: true },
  ];
  assert.equal(dailyStreak(history, '2026-11-12'), 3);
  assert.equal(dailyStreak(history.slice(1), '2026-11-12'), 2);
  assert.equal(dailyStreak([{ date: '2026-11-10', completed: true }], '2026-11-12'), 0);
  assert.equal(dailyStreak([], '2026-11-12'), 0);
  assert.equal(
    dailyStreak([{ date: '2026-11-12', completed: false }, { date: '2026-11-11', completed: true }], '2026-11-12'),
    1,
  );
});

test('daily selection returns five unique balanced questions with a program slot', () => {
  const first = selectDailyQuestions('2099-01-01');
  assert.equal(first.length, 5);
  assert.equal(new Set(first.map((question) => question.key)).size, 5);
  assert.equal(first.filter((question) => question.type === 'code').length, 1);
  assert.ok(first.some((question) => question.category === 'program'));
  assert.ok(first.some((question) => question.category === 'mcq'));
  assert.ok(first.some((question) => question.category === 'logic'));
  assert.ok(first.some((question) => question.category === 'debug'));
  assert.ok(first.every((question) => ['java', 'python', 'c', 'cpp'].includes(question.language)));
  assert.ok(first.every((question) => ['1', '2', '3'].includes(String(question.level))));

  const second = selectDailyQuestions('2099-01-01');
  assert.deepEqual(
    second.map((question) => question.key),
    first.map((question) => question.key),
    'the same date must select the same set before it is persisted',
  );
});

test('different dates produce different deterministic seeds', () => {
  const first = selectDailyQuestions('2099-01-01');
  const second = selectDailyQuestions('2099-01-02');
  assert.notDeepEqual(
    second.map((question) => question.key),
    first.map((question) => question.key),
  );
});
