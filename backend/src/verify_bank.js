'use strict';
/**
 * verify_bank.js — content correctness gate.
 *
 * For every seed file under data/bank/<lang>/*.json:
 *   - compile each reference solution once and run it against EVERY example and
 *     test case through the same evaluator used for student submissions;
 *   - record a per-question verdict in data/bank/verification_report.json;
 *   - exit 1 if any reference solution fails.
 *
 * This is the mechanism that guarantees "verified" only means execution-verified.
 * Run AFTER importing fresh edits:  node backend/src/verify_bank.js
 * Then import to store verified flags: node backend/src/import.js
 *
 * Optional filter:  node backend/src/verify_bank.js java/variables
 */
const fs = require('fs');
const path = require('path');
const executor = require('./executor');

const BANK_DIR = path.join(__dirname, '../../data/bank');
const REPORT_PATH = process.env.VERIFY_REPORT
  ? path.resolve(process.env.VERIFY_REPORT)
  : path.join(BANK_DIR, 'verification_report.json');

async function verifyQuestion(lang, q) {
  const code = q.type === 'predict_output' ? (q.solution || '') : (q.solution?.code || '');
  if (!code.trim()) return { id: q.id, status: 'fail', reason: 'no solution code' };

  const cases = [
    ...(q.examples || []).map((e, i) => ({ input: e.input ?? '', output: e.output ?? '', name: `example ${i + 1}` })),
    ...(q.tests || []).map((t, i) => ({ input: t.input ?? '', output: t.output ?? '', name: `test ${i + 1}` })),
  ];
  if (!cases.length) return { id: q.id, status: 'fail', reason: 'no tests/examples' };

  const r = await executor.runSubmission(
    lang,
    code,
    cases.map((c) => ({ input: c.input, expected_output: c.output, hidden: c.name.startsWith('test') })),
  );

  if (r.status === 'accepted') {
    return { id: q.id, status: 'pass', count: cases.length, used: r.executionMode || 'local' };
  }
  if (r.status === 'compile_error') {
    return {
      id: q.id, status: 'fail', reason: 'compile error',
      detail: (r.stderr || '').split('\n').slice(0, 6).join(' | '),
    };
  }
  const failed = r.results.find((x) => !x.pass);
  const idx = failed ? r.results.indexOf(failed) : -1;
  const label = idx >= 0 ? cases[idx].name : 'case';
  const reason = r.status === 'runtime_error' ? `runtime error (${label})`
    : r.status === 'time_limit_exceeded' ? `time limit exceeded (${label})`
      : r.status === 'error' ? `execution infrastructure error (${label})`
        : `output mismatch (${label})`;
  return {
    id: q.id, status: 'fail', reason,
    detail: `expected=${JSON.stringify((failed?.expected ?? '').slice(0, 200))} got=${JSON.stringify((failed?.actual ?? '').slice(0, 200))}` +
      (r.stderr ? ` stderr=${JSON.stringify(r.stderr.slice(0, 300))}` : ''),
  };
}

async function main() {
  const report = {
    startedAt: new Date().toISOString(),
    evaluator: 'backend/src/executor.js (compile once, behavioral)',
    files: {},
    totals: { pass: 0, fail: 0, skipped: 0 },
  };
  // Comma-separated path fragments: node verify_bank.js java/operators,java/oop
  const filters = (process.argv[2] || '').split(',').map((x) => x.trim()).filter(Boolean);
  // Optional incremental mode: verify only questions from one authoring
  // generator, e.g. VERIFY_GENERATOR=dsa-bridge-v1. Existing results for the
  // rest of a file stay valid and are merged separately.
  const generatorFilter = process.env.VERIFY_GENERATOR || '';
  const langs = ['java', 'python', 'c', 'cpp'];

  for (const lang of langs) {
    const dir = path.join(BANK_DIR, lang);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.json')).sort()) {
      if (filters.length && !filters.some((x) => `${lang}/${f}`.includes(x))) continue;
      const data = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      const questions = generatorFilter
        ? (data.questions || []).filter((q) => q.source?.generator === generatorFilter)
        : (data.questions || []);
      if (!questions.length) continue;
      const results = [];
      for (const q of questions) {
        const started = Date.now();
        const r = await verifyQuestion(lang, q);
        results.push({ ...r, ms: Date.now() - started });
        if (process.env.VERIFY_VERBOSE) {
          console.log(`[verify] ${lang}/${f} ${q.id} ${r.status} ${Date.now() - started}ms${r.reason ? ` (${r.reason})` : ''}`);
        }
        if (r.status === 'pass') report.totals.pass++;
        else if (r.status === 'fail') report.totals.fail++;
        else report.totals.skipped++;
      }
      report.files[`${lang}/${f}`] = {
        topic: data.topic?.id,
        questions: results.length,
        passed: results.filter((r) => r.status === 'pass').length,
        results,
      };
      console.log(`${lang}/${f}: ${report.files[`${lang}/${f}`].passed}/${results.length} verified`);
      // Persist incrementally so an interrupted run still leaves useful evidence.
      fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 1));
    }
  }

  report.finishedAt = new Date().toISOString();
  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 1));
  console.log(`VERIFY COMPLETE: ${report.totals.pass} pass | ${report.totals.fail} fail | ${report.totals.skipped} skipped`);
  process.exit(report.totals.fail > 0 ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(2); });
