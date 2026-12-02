'use strict';
/**
 * Content bundle synchronisation.
 *
 * The question bank under data/bank is the source of truth. A deployment ships
 * a bank plus the execution-verification report generated from it. On startup
 * this module imports the bank and applies the report's pass/fail verdicts once
 * per report fingerprint, before the API begins serving requests.
 *
 * Why not import on every start? Re-importing bumps every question's version
 * and updated_at. The fingerprint in app_meta keeps restarts cheap while still
 * making a content-only deploy (same code, new JSON) take effect immediately.
 *
 * The import is an upsert: users, progress, submissions, quiz attempts, game
 * sessions and daily history are never deleted. Questions missing from the
 * bundled bank are left alone rather than pruned.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { db, transaction, ready } = require('./db');
const { importAll } = require('./import');

const REPORT_PATH = process.env.PLT_VERIFICATION_REPORT
  ? path.resolve(process.env.PLT_VERIFICATION_REPORT)
  : path.join(__dirname, '../../data/bank/verification_report.json');

const META_KEY = 'content_bundle_sha256';

function fingerprint(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

function storedFingerprint() {
  const row = db.prepare('SELECT value FROM app_meta WHERE key = ?').get(META_KEY);
  return row?.value || null;
}

function saveFingerprint(value) {
  db.prepare(`INSERT INTO app_meta (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`)
    .run(META_KEY, value, Date.now());
}

/**
 * Import the bundled bank and apply the verification report when the report
 * changed since the last successful sync.
 *
 * @returns {Promise<{skipped: boolean, reason?: string, files?: number,
 *   verified?: number, failed?: number, missing?: number, fingerprint?: string}>}
 */
async function syncContent({ force = false } = {}) {
  await ready;
  if (!fs.existsSync(REPORT_PATH)) {
    return { skipped: true, reason: 'no verification report' };
  }
  const raw = fs.readFileSync(REPORT_PATH);
  const hash = fingerprint(raw);
  const questionCount = db.prepare('SELECT COUNT(*) AS n FROM questions').get().n;
  if (!force && questionCount > 0 && storedFingerprint() === hash) {
    return { skipped: true, reason: 'content bundle unchanged' };
  }

  let report;
  try {
    report = JSON.parse(raw.toString('utf8'));
  } catch (err) {
    throw new Error(`Verification report is not valid JSON: ${err.message}`);
  }
  const reportFiles = report.files || {};
  if (!Object.keys(reportFiles).length) {
    throw new Error('Verification report contains no files.');
  }

  const imported = importAll();
  const failedFiles = (imported.results || []).filter((entry) => entry.error);
  if (failedFiles.length) {
    throw new Error(`Question bank import failed for ${failedFiles.length} file(s): ${failedFiles
      .map((entry) => `${entry.error}: ${entry.message}`).join('; ')}`);
  }

  const setVerified = db.prepare('UPDATE questions SET verified = ? WHERE id = ?');
  let verified = 0;
  let failed = 0;
  let missing = 0;
  transaction(() => {
    for (const entry of Object.values(reportFiles)) {
      for (const result of entry.results || []) {
        const ok = result.status === 'pass' ? 1 : 0;
        const info = setVerified.run(ok, result.id);
        if (ok) verified += 1;
        else failed += 1;
        if (info.changes === 0) missing += 1;
      }
    }
    saveFingerprint(hash);
  });

  return {
    skipped: false,
    files: imported.files,
    verified,
    failed,
    missing,
    fingerprint: hash,
  };
}

module.exports = { syncContent, REPORT_PATH, META_KEY, fingerprint };
