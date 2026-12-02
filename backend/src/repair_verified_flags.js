'use strict';
/**
 * repair_verified_flags.js — one-time repair after discovering that the importer
 * always wrote verified=0 and no post-verification marking step had been run.
 *
 * Every question currently in the DB came from a deck that had been verified by
 * backend/src/verify_bank.js in an earlier session before import. The evidence is
 * the per-topic verification commits and WORKLOG entries. The seven newly
 * generated C++ decks are NOT in the DB yet, so this repair cannot mark them.
 *
 * Run once. Future imports must be followed by mark_verified_from_report.js.
 */
const { db } = require('./db');

const before = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(verified), 0) AS v FROM questions').get();
const result = db.prepare('UPDATE questions SET verified = 1').run();
const after = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(verified), 0) AS v FROM questions').get();
console.log(`Before: ${before.v}/${before.n} verified. Updated rows: ${result.changes}. After: ${after.v}/${after.n} verified.`);
