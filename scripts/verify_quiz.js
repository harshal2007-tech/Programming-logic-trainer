'use strict';
/**
 * Verify the active quiz bank in data/quiz/<language>.json:
 *  - every language has 30 questions, 10 per level and all ten question types;
 *  - every question has four unique options, a valid answer, an explanation,
 *    a misconception, a hint, a time estimate and a real practice-topic link;
 *  - ids and question fingerprints are unique across all four banks;
 *  - every executable expectedOutput is produced by the real toolchain.
 *
 * Two C++ edge-case questions ask what happens when a program throws or has
 * undefined behaviour. Their expected answer is conceptual, not stdout, so they
 * are listed explicitly and skipped by the execution check.
 *
 * Run: node scripts/verify_quiz.js
 */
const fs = require('fs');
const path = require('path');
const executor = require('../backend/src/executor');
const { db, ready } = require('../backend/src/db');

const LANGUAGES = ['java', 'python', 'c', 'cpp'];
const LEVELS = [1, 2, 3];
const TYPES = [
  'predict_output', 'find_bug', 'choose_logic', 'complete_code', 'arrange_steps',
  'mcq', 'dry_run', 'edge_case', 'algorithm_design', 'spot_mistake',
];
const CODE_TYPES = new Set(['predict_output', 'find_bug', 'complete_code', 'spot_mistake', 'dry_run']);
const NON_EXECUTABLE = new Map([
  ['cpp-l2-08', 'the answer is an exception type, not stdout'],
  ['cpp-l3-07', 'empty-vector front() is undefined behaviour and not deterministic'],
]);

/**
 * C questions often show a fragment (statements or a helper function) rather
 * than a complete translation unit. Wrap those fragments in main() and add the
 * standard headers they use. Complete programs are executed unchanged.
 */
function sourceForExecution(question) {
  let code = question.code;
  if (question.language !== 'c' || /\b(?:int|void)\s+main\s*\(/.test(code)) return code;
  const includes = ['#include <stdio.h>'];
  if (/\b(?:strlen|strcmp|strcpy|strncpy|strcat|strchr|strstr)\s*\(/.test(code)) {
    includes.push('#include <string.h>');
  }
  // A leading helper function must stay at file scope; the remaining statements
  // go inside main(). This bank has one such fragment (recursive digit sum).
  const helper = code.match(/^((?:unsigned\s+|signed\s+|long\s+|short\s+)*(?:int|void|char|float|double|size_t|long long))\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*\{([\s\S]*?)\n\}\s*/);
  let helperSource = '';
  if (helper) {
    helperSource = `${helper[1]} ${helper[2]}(${helper[3]}) {\n${helper[4]}\n}\n`;
    code = code.slice(helper[0].length);
  }
  return `${includes.join('\n')}\n${helperSource}int main(void) {\n${code}\nreturn 0;\n}`;
}

(async () => {
  await ready;
  const problems = [];
  const ids = new Set();
  const fingerprints = new Set();
  const topicIds = new Set(db.prepare('SELECT id FROM topics').all().map((row) => row.id));
  let total = 0;
  let executed = 0;

  for (const language of LANGUAGES) {
    const file = path.join(__dirname, `../data/quiz/${language}.json`);
    const bank = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (!Array.isArray(bank)) {
      problems.push(`${language}: bank is not an array`);
      continue;
    }
    if (bank.length !== 30) problems.push(`${language}: expected 30 questions, found ${bank.length}`);

    const byLevel = { 1: 0, 2: 0, 3: 0 };
    const byType = new Set();
    const answers = [0, 0, 0, 0];

    for (const q of bank) {
      total += 1;
      const id = q.id || `${language}-missing-id`;

      if (q.language !== language) problems.push(`${id}: language is ${q.language}, expected ${language}`);
      if (!LEVELS.includes(q.level)) problems.push(`${id}: invalid level ${q.level}`);
      else byLevel[q.level] += 1;
      if (!TYPES.includes(q.type)) problems.push(`${id}: invalid type ${q.type}`);
      else byType.add(q.type);

      if (typeof q.topic !== 'string' || !q.topic.trim()) problems.push(`${id}: missing topic`);
      if (typeof q.topicLabel !== 'string' || !q.topicLabel.trim()) problems.push(`${id}: missing topicLabel`);
      if (typeof q.practiceTopicId !== 'string' || !topicIds.has(q.practiceTopicId)) {
        problems.push(`${id}: practiceTopicId ${q.practiceTopicId} is not a real topic`);
      }

      if (typeof q.prompt !== 'string' || q.prompt.trim().length < 10) problems.push(`${id}: prompt is too short`);
      if (!Array.isArray(q.options) || q.options.length !== 4) {
        problems.push(`${id}: expected exactly four options`);
      } else {
        if (new Set(q.options).size !== 4) problems.push(`${id}: options are not unique`);
        for (const option of q.options) {
          if (typeof option !== 'string' || !option.trim()) problems.push(`${id}: empty option`);
        }
      }
      if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= 4) {
        problems.push(`${id}: invalid answer index ${q.answer}`);
      } else {
        answers[q.answer] += 1;
      }

      if (typeof q.explanation !== 'string' || q.explanation.trim().length < 40) problems.push(`${id}: explanation is too short`);
      if (typeof q.misconception !== 'string' || q.misconception.trim().length < 20) problems.push(`${id}: misconception is too short`);
      if (typeof q.hint !== 'string' || q.hint.trim().length < 15) problems.push(`${id}: hint is too short`);
      if (!Number.isFinite(q.estimatedSeconds) || q.estimatedSeconds < 10 || q.estimatedSeconds > 600) {
        problems.push(`${id}: estimatedSeconds must be between 10 and 600`);
      }
      if (q.optionFeedback != null) {
        if (!Array.isArray(q.optionFeedback) || q.optionFeedback.length !== 4) {
          problems.push(`${id}: optionFeedback must have four entries`);
        } else {
          q.optionFeedback.forEach((text, index) => {
            if (typeof text !== 'string' || !text.trim()) problems.push(`${id}: optionFeedback[${index}] is empty`);
          });
        }
      }

      if (CODE_TYPES.has(q.type) && (typeof q.code !== 'string' || q.code.trim().length < 5)) {
        problems.push(`${id}: ${q.type} needs a code snippet`);
      }

      if (typeof q.expectedOutput === 'string') {
        if (typeof q.code !== 'string' || !q.code.trim()) {
          problems.push(`${id}: expectedOutput without code`);
        } else if (NON_EXECUTABLE.has(q.id)) {
          // Conceptual exception/undefined-behaviour answer; checked structurally.
        } else {
          const result = await executor.executeOnce(language, sourceForExecution(q), '');
          executed += 1;
          if (result.status !== 'success') {
            problems.push(`${id}: execution ${result.status}: ${String(result.stderr || '').slice(0, 160)}`);
          } else if (!executor.compare(q.expectedOutput, result.stdout)) {
            problems.push(`${id}: expected ${JSON.stringify(q.expectedOutput)} but got ${JSON.stringify(result.stdout)}`);
          }
        }
      }

      if (ids.has(q.id)) problems.push(`${id}: duplicate id`);
      else ids.add(q.id);

      const fingerprint = JSON.stringify([q.language, q.prompt, q.code || '', q.options]);
      if (fingerprints.has(fingerprint)) problems.push(`${id}: duplicate prompt/code/options`);
      else fingerprints.add(fingerprint);
    }

    for (const level of LEVELS) {
      if (byLevel[level] !== 10) problems.push(`${language}: level ${level} has ${byLevel[level]} questions, expected 10`);
    }
    for (const type of TYPES) {
      if (!byType.has(type)) problems.push(`${language}: missing question type ${type}`);
    }
    if (Math.max(...answers) - Math.min(...answers) > 1) {
      problems.push(`${language}: answer positions are unbalanced (${answers.join('/')})`);
    }
  }

  if (total !== 120) problems.push(`bank total is ${total}, expected 120`);

  console.log(`Quiz bank: ${total} questions across ${LANGUAGES.length} languages; ${executed} executable outputs verified; ${NON_EXECUTABLE.size} conceptual edge cases skipped.`);
  if (problems.length) {
    console.error(`FAIL: ${problems.length} problem(s)`);
    for (const problem of problems) console.error(' - ' + problem);
    process.exit(1);
  }
  console.log('PASS: the quiz bank is well-formed, linked to real topics and its executable answers match real toolchain output.');
})().catch((err) => {
  console.error('FAIL:', err.stack || err.message);
  process.exit(1);
});
