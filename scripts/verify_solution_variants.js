'use strict';
/**
 * verify_solution_variants.js — execute every curated solution variant against
 * the question's real public and hidden tests. Only a real Accepted result sets
 * solution_variants.verified = 1.
 *
 * Run: node scripts/verify_solution_variants.js
 */
const fs = require('fs');
const path = require('path');
const { db } = require('../backend/src/db');
const executor = require('../backend/src/executor');
const curriculum = require('../backend/src/curriculum');
const { deriveRequirements } = require('../backend/src/requirements');

const file = path.join(__dirname, '../data/solution-variants.json');

(async () => {
  if (!fs.existsSync(file)) {
    console.error('No data/solution-variants.json found.');
    process.exit(1);
  }
  const entries = JSON.parse(fs.readFileSync(file, 'utf8'));
  const results = [];
  let failed = 0;

  for (const entry of entries) {
    const question = db.prepare(`
      SELECT q.id, q.title, q.statement, q.concept, q.objective, t.language_id
      FROM questions q JOIN topics t ON t.id = q.topic_id WHERE q.id = ?`).get(entry.questionId);
    if (!question) {
      results.push({ id: entry.questionId, slug: entry.slug, status: 'missing_question' });
      failed += 1;
      continue;
    }
    const tests = db.prepare(
      'SELECT input, expected_output, hidden FROM test_cases WHERE question_id = ? ORDER BY sort_order'
    ).all(entry.questionId);
    if (!tests.length) {
      results.push({ id: entry.questionId, slug: entry.slug, status: 'no_tests' });
      failed += 1;
      continue;
    }
    const requirements = deriveRequirements(question);
    const result = await executor.runSubmission(question.language_id, entry.code, tests, requirements);
    const ok = result.status === 'accepted';
    if (ok) curriculum.markVerified(entry.questionId, entry.slug);
    results.push({
      id: entry.questionId,
      slug: entry.slug,
      language: question.language_id,
      status: result.status,
      passed: result.passed,
      total: result.total,
      durationMs: result.durationMs,
      stderr: ok ? undefined : String(result.stderr || '').slice(0, 500),
    });
    if (!ok) failed += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${question.language_id} ${entry.questionId} ${entry.slug}: ` +
      `${result.status} ${result.passed}/${result.total} in ${result.durationMs} ms`);
    if (!ok && result.stderr) console.log(String(result.stderr).slice(0, 800));
  }

  console.log(`\n${results.length - failed}/${results.length} variants verified by real execution.`);
  process.exit(failed ? 1 : 0);
})().catch((err) => {
  console.error(err.stack || err);
  process.exit(2);
});
