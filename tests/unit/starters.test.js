'use strict';
/**
 * Starter-template integrity tests.
 *
 * A starter is the first code a learner sees. It must compile even before they
 * edit it. The original Java Variables topic shipped starters that imported
 * Scanner and called sc.close() without ever declaring sc, so every learner saw
 * "cannot find symbol: variable sc" on their first Run. These tests prevent that
 * class of content bug from returning.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { createRunnerFromFiles } = require('../../backend/src/executor');

const BANK_DIR = path.join(__dirname, '../../data/bank');

function readBank() {
  const files = [];
  for (const language of fs.readdirSync(BANK_DIR)) {
    const dir = path.join(BANK_DIR, language);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.json')) continue;
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      files.push({ language, name, data });
    }
  }
  return files;
}

test('every Java starter that uses sc.* declares sc before use', () => {
  const problems = [];
  for (const { name, data } of readBank()) {
    if (data.language !== 'java') continue;
    for (const q of data.questions || []) {
      const code = String(q.starterCode || '');
      if (!/\bsc\s*\./.test(code)) continue;
      const declared = /\b(?:Scanner|var)\s+sc\s*=/.test(code);
      if (!declared) problems.push(`${name} :: ${q.id}`);
    }
  }
  assert.deepEqual(problems, [], `broken Scanner starters: ${problems.join(', ')}`);
});

test('Java Variables starters compile unchanged (the regression that caused the bug report)', { timeout: 120000 }, async () => {
  const file = path.join(BANK_DIR, 'java/variables.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const failures = [];
  for (const q of data.questions) {
    const files = [{ path: 'Main.java', content: q.starterCode || '' }];
    const runner = await createRunnerFromFiles('java', files, 'Main.java');
    if (runner.compileError) failures.push(`${q.id}: ${runner.stderr}`);
    runner.cleanup();
  }
  assert.deepEqual(failures, [], failures.join('\n'));
});
