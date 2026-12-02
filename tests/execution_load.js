'use strict';
/*
 * Bounded execution load check (not a read-only HTTP load test).
 * Requires the server to be running.
 *
 *   node tests/execution_load.js
 *   BASE_URL=https://... node tests/execution_load.js
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(BASE);
const TEST_IP = `198.51.100.${1 + Math.floor(Math.random() * 200)}`;
const REQUESTS = parseInt(process.env.EXEC_LOAD_REQUESTS || '12', 10);
const CONCURRENCY = parseInt(process.env.EXEC_LOAD_CONCURRENCY || '4', 10);

async function call(path, options = {}, cookie) {
  const headers = { ...(options.headers || {}) };
  if (cookie) headers.cookie = cookie;
  if (LOCAL) headers['x-forwarded-for'] = TEST_IP;
  const res = await fetch(BASE + path, { ...options, headers });
  const text = await res.text();
  let body;
  try { body = JSON.parse(text); } catch { body = text; }
  return { res, body, cookie: res.headers.getSetCookie?.()[0] || res.headers.get('set-cookie') };
}

function percentile(values, p) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length))] || 0;
}

async function main() {
  const stamp = Date.now();
  const username = `load${stamp}`;
  const password = 'LoadPass1234';
  const reg = await call('/api/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ username, email: `${username}@example.com`, password }),
  });
  if (!reg.res.ok) throw new Error(`register failed ${reg.res.status}: ${JSON.stringify(reg.body)}`);
  let cookie = reg.cookie;
  if (!cookie) {
    const login = await call('/api/auth/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: username, password }),
    });
    if (!login.res.ok) throw new Error(`login failed ${login.res.status}`);
    cookie = login.cookie;
  }
  if (!cookie) throw new Error('no session cookie');

  const lang = await call('/api/languages/python', {}, cookie);
  const topicId = lang.body.topics[0].id;
  const topic = await call(`/api/topics/${topicId}`, {}, cookie);
  const questionId = topic.body.questions[0].id;

  const snippets = [
    {
      lang: 'java',
      questionId: null,
      code: `public class Main { public static void main(String[] a){ System.out.println("load-java"); } }`,
      expect: 'load-java',
    },
    {
      lang: 'python',
      questionId,
      code: `print("load-python")`,
      expect: 'load-python',
    },
  ];

  const started = Date.now();
  const durations = [];
  const failures = [];
  let next = 0;

  async function worker() {
    while (next < REQUESTS) {
      const i = next++;
      const s = snippets[i % snippets.length];
      const t = Date.now();
      try {
        const run = await call('/api/execute', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ questionId: s.questionId, code: s.code, input: '' }),
        }, cookie);
        const ms = Date.now() - t;
        durations.push(ms);
        if (!run.res.ok || !run.body.ok || !String(run.body.stdout || '').includes(s.expect)) {
          failures.push({ i, lang: s.lang, status: run.res.status, body: run.body });
        }
      } catch (err) {
        durations.push(Date.now() - t);
        failures.push({ i, lang: s.lang, error: err.message });
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  const elapsedMs = Date.now() - started;
  const result = {
    ok: failures.length === 0,
    base: BASE,
    requests: REQUESTS,
    concurrency: CONCURRENCY,
    elapsedMs,
    requestsPerSecond: Number((REQUESTS / (elapsedMs / 1000)).toFixed(1)),
    p50Ms: percentile(durations, 50),
    p95Ms: percentile(durations, 95),
    maxMs: Math.max(...durations),
    failures,
  };
  console.log(JSON.stringify(result, null, 2));
  if (failures.length) process.exit(1);
}

main().catch((err) => { console.error(err.stack || err.message); process.exit(1); });
