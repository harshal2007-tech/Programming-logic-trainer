'use strict';
/**
 * mark_verified_from_report.js — apply the execution-verifier verdict to the DB.
 *
 * The importer intentionally inserts questions with verified=0. Only this script
 * (run after a successful verify_bank.js pass) may set verified=1. A failed or
 * skipped question is explicitly marked 0, so a bank edit can never keep a stale
 * "verified" badge.
 *
 * Usage: node backend/src/mark_verified_from_report.js [reportPath]
 */
const fs = require('fs');
const path = require('path');
const { db, transaction } = require('./db');

const reportPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, '../../data/bank/verification_report.json');

if (!fs.existsSync(reportPath)) {
  console.error(`Report not found: ${reportPath}`);
  process.exit(1);
}

const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
const setVerified = db.prepare('UPDATE questions SET verified = ? WHERE id = ?');

let pass = 0;
let fail = 0;
let missing = 0;

transaction(() => {
  for (const [file, entry] of Object.entries(report.files || {})) {
    for (const result of entry.results || []) {
      const ok = result.status === 'pass' ? 1 : 0;
      const info = setVerified.run(ok, result.id);
      if (ok) pass += 1;
      else fail += 1;
      if (info.changes === 0) missing += 1;
    }
    console.log(`${file}: ${(entry.results || []).filter((r) => r.status === 'pass').length}/${(entry.results || []).length} marked verified`);
  }
});

const total = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(verified), 0) AS v FROM questions').get();
console.log(`Applied ${pass} pass / ${fail} non-pass flags; ${missing} report ids not present in DB.`);
console.log(`DB now: ${total.v}/${total.n} questions verified.`);
process.exit(missing > 0 ? 2 : 0);
