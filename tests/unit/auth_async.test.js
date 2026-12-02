'use strict';

// Isolate this test from the developer/production database. The test runner
// starts each file in its own process, so setting PLT_DATA_DIR here is safe.
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plt-auth-unit-'));
process.env.PLT_DATA_DIR = dataDir;

const test = require('node:test');
const assert = require('node:assert/strict');

const auth = require('../../backend/src/auth');
const { db, ready, migrate } = require('../../backend/src/db');

function createUser() {
  const id = crypto.randomUUID();
  db.prepare(
    'INSERT INTO users (id, email, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(id, `${id}@example.test`, `user-${id.slice(0, 8)}`, auth.hashPassword('unit-test'), 'student', Date.now());
  return id;
}

test('async scrypt hashes are salted and verify only the original password', async () => {
  const a = await auth.hashPasswordAsync('CorrectHorseBatteryStaple');
  const b = await auth.hashPasswordAsync('CorrectHorseBatteryStaple');
  assert.notEqual(a, b);
  assert.match(a, /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.equal(await auth.verifyPasswordAsync('CorrectHorseBatteryStaple', a), true);
  assert.equal(await auth.verifyPasswordAsync('wrong-password', a), false);
  assert.equal(await auth.verifyPasswordAsync('CorrectHorseBatteryStaple', b), true);
});

test('async verification fails closed for malformed stored hashes', async () => {
  assert.equal(await auth.verifyPasswordAsync('x', ''), false);
  assert.equal(await auth.verifyPasswordAsync('x', null), false);
  assert.equal(await auth.verifyPasswordAsync('x', 'scrypt:not-hex:not-hex'), false);
  assert.equal(await auth.verifyPasswordAsync('x', 'plain:text'), false);
});

test('session tokens are stored only as a SHA-256 digest', async () => {
  await ready;
  const userId = createUser();
  const token = auth.createSession(userId);
  const hash = auth.hashSessionToken(token);

  assert.match(token, /^[0-9a-f]{64}$/);
  assert.match(hash, /^[0-9a-f]{64}$/);
  assert.notEqual(token, hash);

  const row = db.prepare('SELECT token, token_hash FROM sessions WHERE token_hash = ?').get(hash);
  assert.ok(row);
  assert.equal(row.token_hash, hash);
  assert.notEqual(row.token, token);
  assert.match(row.token, /^[0-9a-f-]{36}$/);

  auth.destroySession(token);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE token_hash = ?').get(hash).n, 0);
  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
});

test('session middleware accepts the cookie token and rejects an unknown one', async () => {
  await ready;
  const userId = createUser();
  const token = auth.createSession(userId);

  const req = { headers: { cookie: `plt_session=${token}` } };
  const res = { removeHeader() {}, clearCookie() {} };
  let called = 0;
  auth.sessionMiddleware(req, res, () => { called += 1; });
  assert.equal(called, 1);
  assert.equal(req.user.id, userId);

  const badReq = { headers: { cookie: 'plt_session=not-a-real-token' } };
  auth.sessionMiddleware(badReq, res, () => {});
  assert.equal(badReq.user, null);

  auth.destroySession(token);
  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
});

test('malformed cookie percent-encoding cannot throw out of session middleware', () => {
  const req = { headers: { cookie: 'plt_session=%E0%A4%A' } };
  const res = { removeHeader() {}, clearCookie() {} };
  let called = 0;
  assert.doesNotThrow(() => auth.sessionMiddleware(req, res, () => { called += 1; }));
  assert.equal(called, 1);
  assert.equal(req.user, null);
});

test('production session cookies are HttpOnly, SameSite=Lax and Secure', () => {
  const previous = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  try {
    const headers = {};
    auth.setSessionCookie(
      { setHeader(name, value) { headers[name] = value; } },
      'test-token',
      { headers: {} }
    );
    const cookie = headers['Set-Cookie'];
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
    assert.match(cookie, /Secure/);
    assert.match(cookie, /Max-Age=2592000/);
  } finally {
    if (previous === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous;
  }
});

test('legacy raw session tokens are hashed in place without logging users out', async () => {
  await ready;
  const userId = createUser();
  const legacyToken = `legacy-${crypto.randomBytes(16).toString('hex')}`;
  const now = Date.now();
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(legacyToken, userId, now, now + 60_000);

  migrate();

  const row = db.prepare('SELECT token, token_hash FROM sessions WHERE token_hash = ?')
    .get(auth.hashSessionToken(legacyToken));
  assert.ok(row);
  assert.equal(row.token_hash, auth.hashSessionToken(legacyToken));
  assert.notEqual(row.token, legacyToken);

  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
});
