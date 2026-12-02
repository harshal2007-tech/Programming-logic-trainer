'use strict';
/**
 * db.js — SQLite access layer using Node's built-in node:sqlite (DatabaseSync).
 * No native npm dependencies required.
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const DATA_DIR = process.env.PLT_DATA_DIR
  ? path.resolve(process.env.PLT_DATA_DIR)
  : path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'app.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');

// The API may run as root inside the container so it can spawn learner code as
// an unprivileged user. Keep the database readable only by the API account.
try {
  if (process.platform !== 'win32') {
    fs.chmodSync(DATA_DIR, 0o700);
    if (fs.existsSync(DB_FILE)) fs.chmodSync(DB_FILE, 0o600);
  }
} catch (_) {
  // A platform-managed volume may reject chmod; the container boundary still applies.
}

function migrate() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  db.exec(schema);

  // Sessions used to store the raw cookie token. Hash it at rest and replace the
  // raw value with an opaque id, preserving existing sessions so the upgrade
  // does not log every learner out.
  const sessionColumns = new Set(db.prepare('PRAGMA table_info(sessions)').all().map((c) => c.name));
  if (!sessionColumns.has('token_hash')) {
    db.exec('ALTER TABLE sessions ADD COLUMN token_hash TEXT');
  }
  const legacySessions = db.prepare('SELECT token FROM sessions WHERE token_hash IS NULL').all();
  if (legacySessions.length) {
    const updateSession = db.prepare('UPDATE sessions SET token = ?, token_hash = ? WHERE token = ?');
    for (const row of legacySessions) {
      const tokenHash = crypto.createHash('sha256').update(String(row.token), 'utf8').digest('hex');
      updateSession.run(crypto.randomUUID(), tokenHash, row.token);
    }
  }
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS idx_sessions_token_hash ON sessions(token_hash)');

  // Existing databases predate the richer quiz scope. Add columns in place so
  // accounts and prior attempts are preserved; CREATE TABLE IF NOT EXISTS does
  // not alter an existing table.
  const quizColumns = new Set(db.prepare('PRAGMA table_info(quiz_attempts)').all().map((c) => c.name));
  for (const [name, definition] of [
    ['level', 'INTEGER'],
    ['topic', 'TEXT'],
    ['quiz_mode', 'TEXT'],
  ]) {
    if (!quizColumns.has(name)) db.exec(`ALTER TABLE quiz_attempts ADD COLUMN ${name} ${definition}`);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_quiz_attempts_scope ON quiz_attempts(user_id, language_id, level, created_at DESC)');
}

/** Seed the four supported languages (idempotent). */
function seedLanguages() {
  const languages = [
    ['java', 'Java', 'Enterprise-grade class-based language. Strongly typed, verbose but explicit — the standard first language in many engineering courses.', 1],
    ['python', 'Python', 'Readable, beginner-friendly language with dynamic typing. Ideal for learning logic without syntax noise.', 2],
    ['c', 'C', 'Procedural foundation of all modern software. Teaches memory, functions, structures and how computers really work.', 3],
    ['cpp', 'C++', 'Fast systems language extending C with classes, objects and the standard library.', 4],
  ];
  const stmt = db.prepare(
    'INSERT INTO languages (id, name, description, sort_order) VALUES (?, ?, ?, ?) ' +
    'ON CONFLICT(id) DO NOTHING'
  );
  for (const l of languages) stmt.run(...l);
}

function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (_) { /* ignore */ }
    throw err;
  }
}

const ready = (async () => {
  migrate();
  seedLanguages();
})();

module.exports = { db, transaction, ready, migrate, DATA_DIR, DB_FILE };
