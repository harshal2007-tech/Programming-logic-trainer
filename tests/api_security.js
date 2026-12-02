'use strict';
/**
 * Auth/authorisation/input-validation regression checks.
 * Requires a running server. Uses a throwaway account and removes it from the
 * local SQLite database after the run.
 */
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('path');

/**
 * Count the bundled bank so the API check stays about database/bank agreement
 * rather than a hard-coded snapshot that goes stale when content is added.
 */
function bundledBankTotals() {
  const dir = path.join(__dirname, '..', 'data', 'bank');
  let questions = 0;
  const topics = new Set();
  for (const language of ['java', 'python', 'c', 'cpp']) {
    const languageDir = path.join(dir, language);
    if (!fs.existsSync(languageDir)) continue;
    for (const file of fs.readdirSync(languageDir).filter((name) => name.endsWith('.json'))) {
      const data = JSON.parse(fs.readFileSync(path.join(languageDir, file), 'utf8'));
      questions += (data.questions || []).length;
      if (data.topic) topics.add(data.topic);
    }
  }
  return { questions, topics: topics.size };
}

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const DATA_DIR = process.env.PLT_DATA_DIR || path.join(__dirname, '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'app.db');
// Local runs use a unique trusted-proxy client address so a previous test run's
// fixed-window registration limiter cannot mask the assertions below. Public
// runs leave the real proxy-supplied address untouched.
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(BASE);
const TEST_IP = `198.51.100.${1 + Math.floor(Math.random() * 200)}`;

async function request(pathname, { method = 'GET', body, cookie, headers: extraHeaders } = {}) {
  const headers = { ...(extraHeaders || {}) };
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  if (LOCAL) headers['x-forwarded-for'] = TEST_IP;
  const res = await fetch(`${BASE}${pathname}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  return { status: res.status, data, headers: res.headers };
}

(async () => {
  const username = `sec${Date.now().toString(36)}`;
  const password = 'SecurityPass123!';
  let cookie = null;
  try {
    const weak = await request('/api/auth/register', {
      method: 'POST', body: { username: `${username}x`, email: `${username}x@example.com`, password: 'short' },
    });
    assert.equal(weak.status, 400, 'weak password must be rejected');

    const badEmail = await request('/api/auth/register', {
      method: 'POST', body: { username: `${username}e`, email: 'not-an-email', password },
    });
    assert.equal(badEmail.status, 400, 'invalid email must be rejected');

    const registered = await request('/api/auth/register', {
      method: 'POST', body: { username, email: `${username}@example.com`, password },
    });
    assert.equal(registered.status, 200, `register failed: ${JSON.stringify(registered.data)}`);
    const setCookie = registered.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i, 'session cookie must be HttpOnly');
    assert.match(setCookie, /SameSite=Lax/i, 'session cookie must be SameSite=Lax');
    cookie = setCookie.split(';')[0];

    const me = await request('/api/auth/me', { cookie });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.username, username);
    assert.equal(me.data.user.role, 'student');

    const upperLogin = await request('/api/auth/login', {
      method: 'POST', body: { usernameOrEmail: username.toUpperCase(), password },
    });
    assert.equal(upperLogin.status, 200, 'username sign-in must be case-insensitive');
    assert.equal(upperLogin.data.user.username, username);

    const upperEmailLogin = await request('/api/auth/login', {
      method: 'POST', body: { usernameOrEmail: `${username}@example.com`.toUpperCase(), password },
    });
    assert.equal(upperEmailLogin.status, 200, 'email sign-in must be case-insensitive');

    const caseDuplicate = await request('/api/auth/register', {
      method: 'POST',
      body: { username: username.toUpperCase(), email: `${username}.other@example.com`, password },
    });
    assert.equal(caseDuplicate.status, 409, 'case-only duplicate username must be rejected');

    const wrongPassword = await request('/api/auth/login', {
      method: 'POST', body: { usernameOrEmail: username, password: 'WrongPass123!' },
    });
    assert.equal(wrongPassword.status, 401, 'wrong password must still be rejected');

    const forbidden = await request('/api/admin/stats', { cookie });
    assert.equal(forbidden.status, 403, 'student must not access admin stats');

    const noAuthExec = await request('/api/execute', {
      method: 'POST', body: { code: 'print(1)' },
    });
    assert.equal(noAuthExec.status, 401, 'anonymous execution must be rejected');

    const badExec = await request('/api/execute', {
      method: 'POST', cookie, body: { code: '' },
    });
    assert.equal(badExec.status, 400, 'empty code must be rejected');

    const notFound = await request('/api/questions/no-such-question');
    assert.equal(notFound.status, 404, 'missing question must be 404');

    const stats = await request('/api/stats');
    assert.equal(stats.status, 200);
    const expectedBank = bundledBankTotals();
    assert.equal(stats.data.totals.questions, expectedBank.questions, 'bank count changed unexpectedly');
    assert.equal(stats.data.totals.topics, expectedBank.topics, 'topic count changed unexpectedly');

    const headers = (await request('/api/health')).headers;
    assert.equal(headers.get('x-content-type-options'), 'nosniff');
    assert.equal(headers.get('x-frame-options'), 'DENY');
    assert.equal(headers.get('x-powered-by'), null);
    assert.equal(headers.get('cross-origin-opener-policy'), 'same-origin');
    assert.equal(headers.get('cross-origin-resource-policy'), 'same-origin');
    assert.match(headers.get('permissions-policy') || '', /camera=\(\)/);
    const csp = headers.get('content-security-policy') || '';
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(csp, /script-src 'self' blob: 'unsafe-eval'/);

    const blockedOrigin = await request('/api/auth/login', {
      method: 'POST',
      body: { usernameOrEmail: username, password },
      headers: { origin: 'https://evil.example' },
    });
    assert.equal(blockedOrigin.status, 403, 'non-allowlisted Origin must be blocked');

    const blockedFetchSite = await request('/api/auth/login', {
      method: 'POST',
      body: { usernameOrEmail: username, password },
      headers: { 'sec-fetch-site': 'cross-site' },
    });
    assert.equal(blockedFetchSite.status, 403, 'Sec-Fetch-Site: cross-site must be blocked');

    const allowedOrigin = await request('/api/auth/login', {
      method: 'POST',
      body: { usernameOrEmail: username, password },
      headers: { origin: 'http://localhost:3000' },
    });
    assert.equal(allowedOrigin.status, 200, 'allowlisted Origin must be accepted');

    const injection = await request('/api/auth/login', {
      method: 'POST', body: { usernameOrEmail: "' OR 1=1 --", password: 'anything' },
    });
    assert.equal(injection.status, 401, 'SQL injection-shaped login must fail');

    const duplicate = await request('/api/auth/register', {
      method: 'POST', body: { username, email: `${username}@example.com`, password },
    });
    assert.ok([409, 429].includes(duplicate.status),
      `duplicate/rate-limited registration must be rejected, got ${duplicate.status}`);

    const logout = await request('/api/auth/logout', { method: 'POST', cookie });
    assert.equal(logout.status, 200);
    const afterLogout = await request('/api/auth/me', { cookie });
    assert.equal(afterLogout.status, 200);
    assert.equal(afterLogout.data.user, null, 'logout must invalidate the session');

    console.log(JSON.stringify({
      ok: true, checks: 21, user: username,
      checksCovered: ['password', 'email', 'HttpOnly cookie', 'SameSite', 'role guard', 'anonymous execution', 'validation', '404', 'bank counts', 'security headers', 'CSRF origin guard', 'SQL injection', 'duplicate', 'case-insensitive login', 'case-insensitive email login', 'case-only duplicate', 'wrong password', 'logout'],
    }, null, 2));
  } finally {
    try {
      const db = new DatabaseSync(DB_FILE);
      db.prepare('DELETE FROM users WHERE username = ?').run(username);
      db.close();
    } catch (err) {
      console.error('cleanup warning:', err.message);
    }
  }
})().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
