'use strict';
/**
 * api_mobile_auth.js — integration proof for the native bearer-token flow.
 * Run against a live server: node tests/api_mobile_auth.js
 *
 * Verifies that:
 *  - mobile-login returns a one-time bearer token and no session cookie
 *  - the token authenticates /auth/me and account-scoped APIs
 *  - invalid, malformed and revoked tokens are rejected
 *  - mobile-logout revokes only that token
 *  - the raw token is never stored in SQLite (only its SHA-256 hash)
 */
const assert = require('node:assert/strict');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '../data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
const stamp = Date.now();
const username = `mob${stamp}`;
const password = 'MobilePass123!';
let cookie = '';

async function call(pathname, options = {}, headers = {}) {
  const res = await fetch(BASE + pathname, {
    ...options,
    headers: {
      'x-forwarded-for': `198.51.100.${1 + Math.floor(Math.random() * 200)}`,
      ...headers,
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  return { http: res.status, body, setCookie: res.headers.getSetCookie?.()[0] || res.headers.get('set-cookie') };
}

const json = (body) => ({ method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

(async () => {
  try {
    let r = await call('/api/auth/register', json({ username, email: `${username}@example.com`, password }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.ok(r.setCookie, 'web registration still sets a session cookie');
    cookie = r.setCookie;

    // ---- mobile login -------------------------------------------------------
    r = await call('/api/auth/mobile-login', json({ usernameOrEmail: username.toUpperCase(), password, label: 'integration-test' }));
    assert.equal(r.http, 200, JSON.stringify(r.body));
    assert.ok(!r.setCookie, 'mobile login must not set a session cookie');
    assert.match(r.body.token, /^pltm_[0-9a-f]{64}$/);
    assert.equal(r.body.tokenType, 'Bearer');
    assert.ok(r.body.expiresAt > Date.now());
    assert.equal(r.body.user.username, username);
    const token = r.body.token;

    // Wrong password never issues a token.
    r = await call('/api/auth/mobile-login', json({ usernameOrEmail: username, password: 'wrong-password' }));
    assert.equal(r.http, 401);
    assert.equal(r.body.token, undefined);

    // ---- bearer authentication ---------------------------------------------
    r = await call('/api/auth/me', {}, { authorization: `Bearer ${token}` });
    assert.equal(r.http, 200);
    assert.equal(r.body.user.username, username);

    r = await call('/api/auth/me', {}, { authorization: `Bearer ${token.slice(0, -1)}x` });
    assert.equal(r.http, 200);
    assert.equal(r.body.user, null, 'a tampered token must not authenticate');

    r = await call('/api/auth/me', {}, { authorization: `Basic ${token}` });
    assert.equal(r.body.user, null, 'non-Bearer schemes are ignored');

    r = await call('/api/profile', {}, { authorization: `Bearer ${token}` });
    assert.equal(r.http, 200, 'bearer tokens work on account-scoped APIs');
    assert.equal(r.body.user.username, username);

    // ---- only the hash is persisted ----------------------------------------
    const db = new DatabaseSync(DB_FILE);
    try {
      const row = db.prepare('SELECT token_hash, label FROM mobile_tokens WHERE token_hash = ?')
        .get(crypto.createHash('sha256').update(token, 'utf8').digest('hex'));
      assert.ok(row, 'the token hash must exist in mobile_tokens');
      assert.equal(row.label, 'integration-test');
      const leaked = db.prepare('SELECT 1 FROM mobile_tokens WHERE token_hash = ?').get(token);
      assert.equal(leaked, undefined, 'the raw token must never be stored');
    } finally {
      db.close();
    }

    // ---- expired tokens are rejected and removed ----------------------------
    r = await call('/api/auth/mobile-login', json({ usernameOrEmail: username, password, label: 'expiry-test' }));
    assert.equal(r.http, 200);
    const expiringToken = r.body.token;
    const expiringHash = crypto.createHash('sha256').update(expiringToken, 'utf8').digest('hex');
    {
      const expiryDb = new DatabaseSync(DB_FILE);
      try {
        expiryDb.prepare('UPDATE mobile_tokens SET expires_at = 1 WHERE token_hash = ?').run(expiringHash);
      } finally {
        expiryDb.close();
      }
    }
    r = await call('/api/auth/me', {}, { authorization: `Bearer ${expiringToken}` });
    assert.equal(r.body.user, null, 'expired bearer tokens are rejected');
    {
      const expiryDb = new DatabaseSync(DB_FILE);
      try {
        const row = expiryDb.prepare('SELECT 1 FROM mobile_tokens WHERE token_hash = ?').get(expiringHash);
        assert.equal(row, undefined, 'expired bearer token rows are cleaned up');
      } finally {
        expiryDb.close();
      }
    }

    // ---- logout revokes exactly this token ----------------------------------
    r = await call('/api/auth/mobile-logout', { method: 'POST' }, { authorization: `Bearer ${token}` });
    assert.equal(r.http, 200);
    assert.equal(r.body.ok, true);

    r = await call('/api/auth/me', {}, { authorization: `Bearer ${token}` });
    assert.equal(r.body.user, null, 'revoked tokens are rejected');
    r = await call('/api/profile', {}, { authorization: `Bearer ${token}` });
    assert.equal(r.http, 401, 'revoked tokens cannot read account data');

    // The web cookie session created at registration is untouched by mobile logout.
    r = await call('/api/auth/me', {}, { cookie });
    assert.equal(r.body.user?.username, username, 'web session survives mobile logout');

    // Logout without a token is idempotent.
    r = await call('/api/auth/mobile-logout', { method: 'POST' });
    assert.equal(r.http, 200);

    console.log('PASS: mobile bearer login, hashed storage, authentication, tamper rejection and logout all verified.');
  } finally {
    try {
      const db = new DatabaseSync(DB_FILE);
      db.exec('PRAGMA foreign_keys = ON;');
      const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (row) db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
      db.close();
    } catch (err) {
      console.warn('cleanup warning:', err.message);
    }
  }
})().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});
