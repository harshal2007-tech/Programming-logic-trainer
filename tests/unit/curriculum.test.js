'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');

const { db } = require('../../backend/src/db');
const curriculum = require('../../backend/src/curriculum');
const executor = require('../../backend/src/executor');

curriculum.seedVariants();

const QUESTION = 'java-io-l1-03-sum-four';

function createLearner() {
  const id = crypto.randomUUID();
  const stamp = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  db.prepare('INSERT INTO users (id, email, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, `${stamp}@test.local`, `cur${stamp}`, 'scrypt:test:test', 'student', Date.now());
  return id;
}

function removeLearner(id) {
  try { db.prepare('DELETE FROM users WHERE id = ?').run(id); } catch (_) {}
}

test('concept detection ignores comments and string literals', () => {
  const clean = 'public class Main { public static void main(String[] a) { System.out.println("for while"); } }';
  assert.deepEqual([...curriculum.detectConcepts(clean, 'java')], []);
  const loop = 'public class Main { public static void main(String[] a) { for (int i=0;i<3;i++) {} } }';
  assert.deepEqual([...curriculum.detectConcepts(loop, 'java')], ['loops']);
});

test('the loop gate comes from the real Java topic order', () => {
  const gate = curriculum.conceptGate('java', 'loops');
  assert.equal(gate, 7);
  const topic = curriculum.conceptTopic('java', 'loops');
  assert.equal(topic.name, 'For Loops');
});

test('a new learner is recommended the loop-free solution', () => {
  const selected = curriculum.selectSolution(QUESTION, 'no-such-learner');
  assert.equal(selected.primary.slug, 'explicit-reads');
  assert.equal(selected.primary.source, 'variant');
  assert.equal(selected.primary.code.includes('for ('), false);
  assert.equal(selected.primary.code.includes('sc.nextInt()'), true);
  assert.match(selected.curriculum.note, /Input & Output/);
  assert.match(selected.curriculum.note, /For Loops/);
  assert.equal(selected.curriculum.aligned, true);

  const loop = selected.alternatives.find((alt) => alt.slug === 'loop-accumulator');
  assert.ok(loop, 'the loop variant must still be offered');
  assert.equal(loop.available, false);
  assert.deepEqual(loop.missingConcepts, ['loops']);
  assert.equal(loop.requiredTopics[0].topic, 'For Loops');
});

test('a learner who completed For Loops can access the advanced variant', () => {
  const userId = createLearner();
  try {
    const loopsQuestion = db.prepare(`
      SELECT q.id FROM questions q JOIN topics t ON t.id = q.topic_id
      WHERE t.language_id = 'java' AND t.name = 'For Loops' ORDER BY q.seq LIMIT 1`).get();
    assert.ok(loopsQuestion);
    const now = Date.now();
    db.prepare(`INSERT INTO progress
      (user_id, question_id, status, attempts, best_passes, total_tests, completed_at, updated_at)
      VALUES (?, ?, 'completed', 1, 4, 4, ?, ?)`).run(userId, loopsQuestion.id, now, now);

    const selected = curriculum.selectSolution(QUESTION, userId);
    assert.ok(selected.curriculum.taughtThroughOrder >= 7);
    const loop = selected.alternatives.find((alt) => alt.slug === 'loop-accumulator');
    assert.equal(loop.available, true);
    assert.deepEqual(loop.missingConcepts, []);
    // The simplest correct solution is still the primary one.
    assert.equal(selected.primary.slug, 'explicit-reads');
  } finally {
    removeLearner(userId);
  }
});

test('the recommended variant passes every real test case', { timeout: 30000 }, async () => {
  const selected = curriculum.selectSolution(QUESTION, 'no-such-learner');
  const tests = db.prepare(
    'SELECT input, expected_output, hidden FROM test_cases WHERE question_id = ? ORDER BY sort_order'
  ).all(QUESTION);
  assert.equal(tests.length, 4);
  const result = await executor.runSubmission('java', selected.primary.code, tests, []);
  assert.equal(result.status, 'accepted');
  assert.equal(result.passed, 4);
  assert.equal(result.total, 4);
});
