'use strict';
/**
 * Create a consistent SQLite backup with VACUUM INTO.
 *
 * Usage:
 *   node scripts/backup-db.js [output-directory]
 *
 * Defaults:
 *   source: data/app.db (or $PLT_DATA_DIR/app.db)
 *   output: backups/app-<timestamp>.db
 *
 * The source database is only read. The target is a standalone .db file with
 * no -wal/-shm sidecars, safe to copy to a hosting volume.
 */
const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_DIR = process.env.PLT_DATA_DIR
  ? path.resolve(process.env.PLT_DATA_DIR)
  : path.join(ROOT, 'data');
const SOURCE = path.join(DATA_DIR, 'app.db');
const OUT_DIR = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(ROOT, 'backups');

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''").replace(/\\/g, '/')}'`;
}

function tableCount(db, table) {
  try {
    return db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
  } catch (_) {
    return null;
  }
}

if (!fs.existsSync(SOURCE)) {
  console.error(`Database not found: ${SOURCE}`);
  process.exit(1);
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const target = path.join(OUT_DIR, `app-${stamp}.db`);

let sourceDb;
let backupDb;
try {
  sourceDb = new DatabaseSync(SOURCE);
  sourceDb.exec('PRAGMA busy_timeout = 5000;');
  sourceDb.exec(`VACUUM INTO ${sqlString(target)}`);
  sourceDb.close();
  sourceDb = null;

  backupDb = new DatabaseSync(target);
  backupDb.exec('PRAGMA busy_timeout = 5000;');
  const counts = {
    users: tableCount(backupDb, 'users'),
    questions: tableCount(backupDb, 'questions'),
    progress: tableCount(backupDb, 'progress'),
    submissions: tableCount(backupDb, 'submissions'),
    bookmarks: tableCount(backupDb, 'bookmarks'),
    workspaces: tableCount(backupDb, 'workspaces'),
    quizAttempts: tableCount(backupDb, 'quiz_attempts'),
    arenaHistory: tableCount(backupDb, 'arena_history'),
    gameSessions: tableCount(backupDb, 'game_sessions'),
  };
  backupDb.close();
  backupDb = null;

  const bytes = fs.statSync(target).size;
  console.log(JSON.stringify({
    ok: true,
    source: SOURCE,
    target,
    bytes,
    counts,
  }, null, 2));
} catch (err) {
  console.error(`Database backup failed: ${err.stack || err.message}`);
  try { if (sourceDb) sourceDb.close(); } catch (_) { /* ignore */ }
  try { if (backupDb) backupDb.close(); } catch (_) { /* ignore */ }
  process.exit(1);
}
