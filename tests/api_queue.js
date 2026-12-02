'use strict';
/**
 * api_queue.js — proves the HTTP Run path obeys the global execution queue cap.
 *
 * Start the server with:
 *   MAX_CONCURRENT_EXEC=1 MAX_QUEUE_EXEC=1
 *
 * Run: node tests/api_queue.js
 */
const assert = require('node:assert/strict');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const stamp = Date.now().toString(36);

async function request(pathname, { method = 'GET', body, cookie } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  const res = await fetch(BASE + pathname, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = text; }
  return { res, body: parsed, cookie: res.headers.getSetCookie?.()[0] || res.headers.get('set-cookie') };
}

async function main() {
  const username = `queue${stamp}`;
  const password = 'QueueTest123!';
  const register = await request('/api/auth/register', {
    method: 'POST',
    body: { username, email: `${username}@example.test`, password },
  });
  assert.equal(register.res.status, 200, `registration failed: ${JSON.stringify(register.body)}`);
  const cookie = register.cookie.split(';')[0];

  const language = await request('/api/languages/python');
  assert.equal(language.res.status, 200);
  const topic = (language.body.topics || []).find((entry) => entry.id);
  assert.ok(topic, 'no Python topic available');
  const topicData = await request(`/api/topics/${encodeURIComponent(topic.id)}`);
  assert.equal(topicData.res.status, 200);
  const question = (topicData.body.questions || []).find((entry) => entry.id);
  assert.ok(question, 'no Python question available');

  const code = 'import time\ntime.sleep(2)\nprint("queue-ok")';
  const attempts = await Promise.all([1, 2, 3].map(() => request('/api/execute', {
    method: 'POST',
    cookie,
    body: { questionId: question.id, code },
  })));

  const statuses = attempts.map((entry) => entry.res.status);
  const accepted = attempts.filter((entry) => entry.res.status === 200);
  const busy = attempts.filter((entry) => entry.res.status === 503);

  assert.equal(accepted.length, 2, `expected two accepted runs, got statuses ${statuses.join(', ')}`);
  assert.equal(busy.length, 1, `expected one queue-full response, got statuses ${statuses.join(', ')}`);
  assert.match(String(busy[0].body.error || ''), /busy/i);
  assert.equal(busy[0].res.headers.get('retry-after'), '5');
  assert.ok(accepted.every((entry) => entry.body.status === 'success'), 'accepted runs must really execute');

  console.log(JSON.stringify({
    ok: true,
    checks: 5,
    statuses,
    accepted: accepted.length,
    busy: busy.length,
  }, null, 2));
}

main().catch((err) => {
  console.error(err.stack || err.message || err);
  process.exit(1);
});
