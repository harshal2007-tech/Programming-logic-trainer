'use strict';
/**
 * Unit guards for the Programming Game Arena catalogue and rotation.
 *
 * These checks do not need a running server. They use the local SQLite bank for
 * practice questions, exactly like the existing quiz unit tests.
 */
const test = require('node:test');
const assert = require('node:assert/strict');

const bank = require('../../backend/src/game_bank');

// A user id with no history and no finished sessions. The selector only reads
// history tables, so this exercises the unseen-first path without writing.
const NO_USER = '00000000-0000-0000-0000-000000000000';

test('the Arena catalogue has four independent categories and a large verified bank', () => {
  assert.deepEqual(Object.keys(bank.CATEGORIES), ['mixed', 'mcq', 'program', 'debug', 'logic']);
  assert.deepEqual(Object.keys(bank.LEVELS), ['1', '2', '3']);
  assert.equal(bank.POINTS_PER_QUESTION, 20);
  assert.ok(bank.catalogueSize() >= 1300, `catalogue was ${bank.catalogueSize()}`);

  const totals = new Map(bank.categorySummary('mixed').map((row) => [row.id, row.total]));
  assert.equal(totals.get('mixed'), null);
  assert.ok(totals.get('mcq') >= 36, `MCQ total ${totals.get('mcq')}`);
  assert.ok(totals.get('program') >= 1000, `program total ${totals.get('program')}`);
  assert.ok(totals.get('debug') >= 40, `debug total ${totals.get('debug')}`);
  assert.ok(totals.get('logic') >= 56, `logic total ${totals.get('logic')}`);
});

test('a category game never mixes categories and never repeats a question', () => {
  for (const category of ['mcq', 'logic', 'debug', 'program']) {
    const selection = bank.selectQuestions({
      userId: NO_USER, language: 'mixed', category, difficulty: 1, count: 5,
    });
    assert.ok(!selection.error, selection.error);
    assert.equal(selection.questions.length, 5, `${category} returned ${selection.questions.length}`);
    assert.equal(new Set(selection.questions.map((row) => row.key)).size, 5);
    assert.ok(selection.questions.every((row) => row.category === category));
    assert.deepEqual(selection.rotation.categories, [category]);
  }
});

test('mixed mode covers all four categories with five unique questions', () => {
  const selection = bank.selectQuestions({
    userId: NO_USER, language: 'mixed', category: 'mixed', difficulty: 2, count: 5,
  });
  assert.ok(!selection.error, selection.error);
  assert.equal(selection.questions.length, 5);
  assert.equal(new Set(selection.questions.map((row) => row.key)).size, 5);
  assert.deepEqual(
    [...new Set(selection.questions.map((row) => row.category))].sort(),
    ['debug', 'logic', 'mcq', 'program'],
  );
});

test('public question payloads never expose answer keys or hidden tests', () => {
  const choice = bank.selectQuestions({
    userId: NO_USER, language: 'mixed', category: 'mcq', difficulty: 1, count: 5,
  }).questions[0];
  const publicChoice = bank.publicQuestion(choice);
  assert.equal(publicChoice.type, 'choice');
  assert.ok(publicChoice.options.length >= 2);
  assert.ok(!('answer' in publicChoice), 'correct option leaked');
  assert.ok(!('explanation' in publicChoice), 'explanation leaked before answering');
  assert.ok(!('tests' in publicChoice));

  const code = bank.selectQuestions({
    userId: NO_USER, language: 'java', category: 'program', difficulty: 1, count: 5,
  }).questions.find((row) => row.type === 'code');
  assert.ok(code, 'program selection must include a code question');
  const publicCode = bank.publicQuestion(code);
  assert.equal(publicCode.type, 'code');
  assert.ok(!('reference' in publicCode), 'reference solution leaked');
  assert.ok(!('tests' in publicCode), 'full test list leaked');
  assert.ok(!('answer' in publicCode));
  assert.ok(Array.isArray(publicCode.publicTests));
  assert.ok(publicCode.publicTests.every((row) => Object.keys(row).sort().join(',') === 'expected,input'));
});

test('a short filtered pool produces a shorter session and says so', () => {
  const total = bank.categorySummary('java').find((row) => row.id === 'mcq').total;
  const selection = bank.selectQuestions({
    userId: NO_USER, language: 'java', category: 'mcq', difficulty: 1, count: 10,
  });
  assert.ok(!selection.error, selection.error);
  assert.equal(selection.questions.length, Math.min(10, total));
  if (total < 10) {
    assert.match(selection.rotation.note, /Only \d+ verified question\(s\) matched this filter/);
  }
});

test('level selection is a preference with an honest fallback note', () => {
  const selection = bank.selectQuestions({
    userId: NO_USER, language: 'java', category: 'mcq', difficulty: 3, count: 5,
  });
  assert.ok(!selection.error, selection.error);
  assert.equal(selection.questions.length, 5);
  if (selection.rotation.levelFallback > 0) {
    assert.match(selection.rotation.note, /come from nearby levels/);
  }
});
