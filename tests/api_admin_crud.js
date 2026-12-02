'use strict';
/**
 * Admin question CRUD regression test.
 *
 * Requires a running local server and the existing admin smoke account
 * (created by the project's E2E setup). The test creates a temporary
 * unverified question, exercises detail/update/public-visibility/auth,
 * then deletes it. It never touches canonical bank files.
 */
const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const USER = process.env.ADMIN_USERNAME;
const PASS = process.env.ADMIN_PASSWORD;
if (!USER || !PASS) {
  console.error('ADMIN_USERNAME and ADMIN_PASSWORD are required for the admin CRUD test.');
  process.exit(1);
}

async function request(path, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  const res = await fetch(`${BASE}${path}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (_) { data = text; }
  return { status: res.status, data, headers: res.headers };
}

(async () => {
  const login = await request('/api/auth/login', {
    method: 'POST', body: { usernameOrEmail: USER, password: PASS },
  });
  assert.equal(login.status, 200, `admin login failed: ${JSON.stringify(login.data)}`);
  assert.equal(login.data.user.role, 'admin', 'smoke account must be an admin');
  const setCookie = login.headers.get('set-cookie') || '';
  const cookie = setCookie.split(';')[0];
  assert.match(cookie, /^plt_session=/, 'session cookie missing');

  const unauth = await request('/api/admin/questions', {
    method: 'POST', body: { title: 'must not be created' },
  });
  assert.equal(unauth.status, 401, 'unauthenticated create must be 401');

  const language = await request('/api/languages/java');
  assert.equal(language.status, 200, 'could not load Java topics');
  assert.ok(language.data.topics.length > 0, 'no Java topics found');
  const topicId = language.data.topics[0].id;

  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const title = `Admin CRUD smoke ${suffix}`;
  const hiddenSentinel = `HIDDEN_${suffix}`;
  const payload = {
    title,
    topicId,
    level: 1,
    type: 'coding',
    statement: `Temporary admin CRUD test question (${suffix}).`,
    objective: 'Verify admin CRUD without touching canonical content.',
    concept: 'Temporary rows are deleted by the test.',
    inputFormat: 'A number.',
    outputFormat: 'A number.',
    constraints: 'Temporary test only.',
    complexity: 'O(1)',
    starterCode: 'int main(void) { return 0; }',
    examples: [{ input: '2', output: '2', explanation: 'Echo example.' }],
    hints: ['Read the input.', 'Print it back.'],
    tests: [
      { input: '2', output: '2', hidden: false },
      { input: '7', output: hiddenSentinel, hidden: true },
    ],
    edgeCases: ['zero'],
    tags: ['smoke', 'temporary'],
    solution: { code: 'int main(void) { return 0; }', explanationEn: 'No-op solution.', explanationHi: 'No-op.' },
  };

  let createdId = null;
  try {
    const created = await request('/api/admin/questions', { method: 'POST', body: payload, cookie });
    assert.equal(created.status, 201, `create failed: ${JSON.stringify(created.data)}`);
    createdId = created.data.question.id;
    assert.match(createdId, /^admin-java-/, 'server generated an unexpected id');
    assert.equal(created.data.question.verified, 0, 'new admin question must be unverified');
    assert.equal(created.data.tests.length, 2, 'hidden tests missing from admin detail');
    assert.equal(created.data.hints.length, 2, 'hints were not stored');

    const detail = await request(`/api/admin/questions/${encodeURIComponent(createdId)}`, { cookie });
    assert.equal(detail.status, 200);
    assert.equal(detail.data.tests[1].output, hiddenSentinel);
    assert.equal(detail.data.tests[1].hidden, true);

    const publicView = await request(`/api/questions/${encodeURIComponent(createdId)}`);
    assert.equal(publicView.status, 200, 'public question detail failed');
    const publicText = JSON.stringify(publicView.data);
    assert.ok(!publicText.includes(hiddenSentinel), 'hidden test leaked through public endpoint');
    assert.equal(publicView.data.publicTests.length, 1, 'only the public test should be exposed');

    const updated = await request(`/api/admin/questions/${encodeURIComponent(createdId)}`, {
      method: 'PUT', cookie,
      body: { ...payload, title: `${title} updated`, level: 2, hints: ['Only hint now.'] },
    });
    assert.equal(updated.status, 200, `update failed: ${JSON.stringify(updated.data)}`);
    assert.equal(updated.data.question.title, `${title} updated`);
    assert.equal(updated.data.question.level, 2);
    assert.equal(updated.data.question.verified, 0, 'edit must invalidate verification');
    assert.equal(updated.data.hints.length, 1);

    const bad = await request('/api/admin/questions', {
      method: 'POST', cookie,
      body: { ...payload, title: `Invalid ${suffix}`, tests: [] },
    });
    assert.equal(bad.status, 400, 'missing tests must be rejected');

    const deleted = await request(`/api/admin/questions/${encodeURIComponent(createdId)}`, { method: 'DELETE', cookie });
    assert.equal(deleted.status, 200, `delete failed: ${JSON.stringify(deleted.data)}`);
    createdId = null;
    const gone = await request(`/api/admin/questions/${encodeURIComponent(created.data.question.id)}`, { cookie });
    assert.equal(gone.status, 404, 'deleted question still readable');

    console.log(JSON.stringify({
      ok: true,
      checks: 15,
      admin: USER,
      temporaryQuestion: title,
      hiddenTestIsolation: true,
      deleted: true,
    }, null, 2));
  } finally {
    if (createdId) {
      const cleanup = await request(`/api/admin/questions/${encodeURIComponent(createdId)}`, { method: 'DELETE', cookie }).catch(() => null);
      if (cleanup && cleanup.status !== 200) console.error(`WARNING: could not clean up ${createdId}`);
    }
  }
})().catch((err) => {
  console.error(err.stack || err.message);
  process.exit(1);
});
