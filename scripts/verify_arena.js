'use strict';
/**
 * Verify every Arena question before it can be played.
 *
 * - MCQ / output answers must be in range.
 * - Output snippets are actually executed and compared with the marked option.
 * - Every reference solution must pass every public and hidden test.
 * - Every buggy/incomplete starter must fail at least one test.
 *
 * Usage: node scripts/verify_arena.js [--lang java|python|c|cpp]
 */
const executor = require('../backend/src/executor');
const bank = require('../backend/src/arena_bank');

const only = (() => {
  const index = process.argv.indexOf('--lang');
  return index >= 0 ? process.argv[index + 1] : null;
})();

function wrapper(question) {
  if (question.language === 'java') {
    return `public class Main {\n  public static void main(String[] args) {\n${question.code}\n  }\n}\n`;
  }
  if (question.language === 'python') return question.code;
  if (question.language === 'c') {
    return `#include <stdio.h>\nint main(void) {\n${question.code}\n  return 0;\n}\n`;
  }
  return `#include <iostream>\nint main() {\n${question.code}\n  return 0;\n}\n`;
}

async function main() {
  const errors = bank.validateBank();
  const results = [];
  const questions = Object.values(bank.QUESTIONS).filter((q) => !only || q.language === only);
  for (const question of questions) {
    if (question.type === 'mcq' || question.type === 'choice') {
      if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length) {
        errors.push(`${question.id}: invalid answer index`);
        continue;
      }
      if (question.type === 'choice') {
        const expected = question.options[question.answer];
        const run = await executor.executeOnce(question.language, wrapper(question), '');
        const actual = executor.normalizeOutput(run.stdout);
        const ok = run.status === 'success' && executor.compare(expected, actual);
        results.push({ id: question.id, kind: 'output', ok, expected, actual, status: run.status });
        if (!ok) errors.push(`${question.id}: expected output ${JSON.stringify(expected)}, got ${JSON.stringify(actual)} (${run.status})`);
      } else {
        results.push({ id: question.id, kind: 'mcq', ok: true, answer: question.options[question.answer] });
      }
      continue;
    }

    const tests = bank.allTests(question);
    const reference = await executor.runSubmission(question.language, question.reference, tests);
    const refOk = reference.status === 'accepted' && reference.passed === reference.total;
    results.push({
      id: question.id, kind: 'reference', ok: refOk, status: reference.status,
      passed: reference.passed, total: reference.total,
      durationMs: reference.durationMs, mode: reference.executionMode,
    });
    if (!refOk) {
      errors.push(`${question.id}: reference did not pass all tests (${reference.status}, ${reference.passed}/${reference.total}) ${reference.stderr || ''}`.slice(0, 500));
    }

    const starter = await executor.runSubmission(question.language, question.starterCode, tests);
    const starterFails = starter.status !== 'accepted';
    results.push({
      id: question.id, kind: 'starter', ok: starterFails, status: starter.status,
      passed: starter.passed, total: starter.total,
    });
    if (!starterFails) errors.push(`${question.id}: starter unexpectedly passes all tests`);
  }

  const summary = {
    ok: errors.length === 0,
    checked: results.length,
    errors,
    results,
  };
  console.log(JSON.stringify(summary, null, 2));
  if (!summary.ok) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
