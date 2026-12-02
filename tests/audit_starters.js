'use strict';
/**
 * audit_starters.js — compile every starter template in the bank.
 *
 * Usage: node tests/audit_starters.js [java|python|c|cpp|all]
 *
 * This is a content-quality audit, not part of the fast unit suite. It catches
 * broken starter code (for example an undeclared Scanner variable) before a
 * learner ever opens the question.
 */
const fs = require('fs');
const path = require('path');
const { createRunnerFromFiles } = require('../backend/src/executor');
const { javaPublicType } = require('../backend/src/workspace');

const BANK_DIR = path.join(__dirname, '../data/bank');
const requested = (process.argv[2] || 'java').toLowerCase();
const languages = requested === 'all'
  ? fs.readdirSync(BANK_DIR).filter((name) => fs.statSync(path.join(BANK_DIR, name)).isDirectory())
  : [requested];

function entryPathFor(language, code) {
  if (language === 'java') {
    const type = javaPublicType(code);
    return `${type || 'Main'}.java`;
  }
  if (language === 'python') return 'main.py';
  if (language === 'c') return 'main.c';
  return 'main.cpp';
}

(async () => {
  let checked = 0;
  const failures = [];
  for (const language of languages) {
    const dir = path.join(BANK_DIR, language);
    if (!fs.existsSync(dir)) {
      console.error(`No bank directory for ${language}`);
      process.exitCode = 1;
      continue;
    }
    const languageStart = checked;
    console.log(`Auditing ${language} starters...`);
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith('.json')) continue;
      const data = JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'));
      if (data.language !== language) continue;
      for (const q of data.questions || []) {
        const code = String(q.starterCode || '');
        const entryPath = entryPathFor(language, code);
        let runner;
        try {
          runner = await createRunnerFromFiles(language, [{ path: entryPath, content: code }], entryPath);
          checked += 1;
          if (runner.compileError) failures.push({ language, file: name, id: q.id, error: runner.stderr });
        } catch (err) {
          failures.push({ language, file: name, id: q.id, error: err.message });
        } finally {
          runner?.cleanup?.();
        }
        if ((checked - languageStart) % 25 === 0) {
          console.log(`  ${language}: ${checked - languageStart} checked (${failures.length} failure(s) so far)`);
        }
      }
    }
    console.log(`  ${language}: done, ${checked - languageStart} template(s).`);
  }
  console.log(`Checked ${checked} starter templates for ${languages.join(', ')}.`);
  if (failures.length) {
    console.error(`FAILED: ${failures.length} starter template(s) do not compile.`);
    for (const failure of failures) {
      console.error(`\n[${failure.language}] ${failure.file} :: ${failure.id}\n${failure.error}`);
    }
    process.exitCode = 1;
  } else {
    console.log('PASS: every starter template compiles.');
  }
})();
