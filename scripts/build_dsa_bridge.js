'use strict';
/**
 * Build the original DSA-bridge questions into the existing topic files.
 *
 * Run: node scripts/build_dsa_bridge.js
 *
 * The merge is idempotent: only questions with source.generator =
 * "dsa-bridge-v1" are replaced. Existing questions, ids and sequence numbers
 * are preserved. The normal importer and execution verifier still decide what
 * reaches SQLite and what earns the verified badge.
 */
const fs = require('fs');
const path = require('path');
const { GROUPS, makeQuestion } = require('./dsa_bridge/common');

const BANK_DIR = path.join(__dirname, '..', 'data', 'bank');
const groups = [
  ['arrays', require('./dsa_bridge/arrays').problems],
  ['strings', require('./dsa_bridge/strings').problems],
  ['functions', require('./dsa_bridge/functions').problems],
  ['recursion', require('./dsa_bridge/recursion').problems],
  ['patterns', require('./dsa_bridge/patterns').problems],
];

let written = 0;
for (const [groupKey, problems] of groups) {
  if (!problems.length) {
    console.log(`${groupKey}: no problems yet, skipping`);
    continue;
  }
  if (!Array.isArray(problems) || problems.length !== 10) {
    throw new Error(`${groupKey}: expected 10 problems, found ${problems?.length}`);
  }
  const slugs = new Set();
  for (const problem of problems) {
    if (!problem.slug || slugs.has(problem.slug)) throw new Error(`${groupKey}: duplicate slug ${problem.slug}`);
    slugs.add(problem.slug);
    for (const lang of ['java', 'python', 'c', 'cpp']) {
      if (!problem.sol?.[lang]) throw new Error(`${groupKey}/${problem.slug}: missing ${lang} solution`);
    }
  }

  for (const lang of ['java', 'python', 'c', 'cpp']) {
    const target = GROUPS[groupKey][lang];
    const file = path.join(BANK_DIR, lang, `${target.file}.json`);
    const data = JSON.parse(fs.readFileSync(file, 'utf8'));
    const kept = (data.questions || []).filter((question) => question.source?.generator !== 'dsa-bridge-v1');
    const ids = new Set(kept.map((question) => question.id));
    const titles = new Set(kept.map((question) => String(question.title).trim().toLowerCase()));
    let seq = kept.reduce((max, question) => Math.max(max, Number(question.seq) || 0), 0);
    const added = problems.map((problem) => {
      seq += 1;
      const question = makeQuestion(lang, groupKey, problem, seq);
      if (ids.has(question.id)) throw new Error(`${lang}/${target.file}: id collision ${question.id}`);
      if (titles.has(question.title.trim().toLowerCase())) {
        throw new Error(`${lang}/${target.file}: title collision "${question.title}"`);
      }
      ids.add(question.id);
      titles.add(question.title.trim().toLowerCase());
      return question;
    });
    data.questions = [...kept, ...added];
    fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
    written += 1;
    console.log(`${lang}/${target.file}: ${kept.length} existing + ${added.length} DSA-bridge = ${data.questions.length}`);
  }
}
console.log(`Updated ${written} topic files. Run the importer and verifier next.`);
