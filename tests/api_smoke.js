'use strict';
/*
 * Repeatable HTTP smoke test for the four execution runtimes and the C++ grader.
 * Requires the server to be running. Run: node tests/api_smoke.js
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const LOCAL = /^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(BASE);
const TEST_IP = `198.51.100.${1 + Math.floor(Math.random() * 200)}`;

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

async function main() {
  const stamp = Date.now();
  const username = `api${stamp}`;
  const password = 'TestPass123';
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

  const snippets = {
    java: 'public class Main { public static void main(String[] a){ System.out.println("api-java"); } }',
    python: 'print("api-python")',
    c: '#include <stdio.h>\nint main(void){ printf("api-c\\n"); return 0; }',
    cpp: '#include <iostream>\nint main(){ std::cout << "api-cpp" << std::endl; return 0; }',
  };
  const evidence = [];
  const failures = [];
  for (const [lang, code] of Object.entries(snippets)) {
    try {
      const languages = await call('/api/languages', {}, cookie);
      const list = Array.isArray(languages.body) ? languages.body : languages.body.languages;
      const meta = list.find((l) => l.id === lang);
      if (!meta) throw new Error(`language missing: ${lang}`);
      const firstTopic = await call(`/api/languages/${lang}`, {}, cookie);
      const topicId = firstTopic.body.topics[0].id;
      const topic = await call(`/api/topics/${topicId}`, {}, cookie);
      const questionId = topic.body.questions[0].id;
      const run = await call('/api/execute', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ questionId, code, input: '' }),
      }, cookie);
      if (!run.res.ok || !run.body.ok || !String(run.body.stdout).includes(`api-${lang}`)) {
        throw new Error(`${lang} execute failed: ${run.res.status} ${JSON.stringify(run.body)}`);
      }
      evidence.push({ lang, ok: true, stdout: run.body.stdout.trim(), durationMs: run.body.durationMs });
    } catch (err) {
      failures.push({ lang, error: err.message });
      console.error(`FAIL ${lang}: ${err.message}`);
    }
  }

  try {
    const cppTopic = await call('/api/topics/cpp-variables', {}, cookie);
    const cppQuestion = cppTopic.body.questions.find((q) => q.id === 'cpp-variables-l1-01-boolalpha');
    if (!cppQuestion) throw new Error('C++ submit fixture missing');
    const solution = await call(`/api/solution/${cppQuestion.id}`, {}, cookie);
    if (!solution.res.ok || !solution.body.code) throw new Error('solution fetch failed');
    const submit = await call('/api/submit', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ questionId: cppQuestion.id, code: solution.body.code }),
    }, cookie);
    if (!submit.res.ok || submit.body.status !== 'accepted') {
      throw new Error(`C++ submit not accepted: ${submit.res.status} ${JSON.stringify(submit.body)}`);
    }
    evidence.push({
      lang: 'cpp-submit', ok: true, status: submit.body.status,
      passed: submit.body.passed, total: submit.body.total,
    });
  } catch (err) {
    failures.push({ lang: 'cpp-submit', error: err.message });
    console.error(`FAIL cpp-submit: ${err.message}`);
  }

  console.log(JSON.stringify({ ok: failures.length === 0, user: username, evidence, failures }, null, 2));
  if (failures.length) process.exit(1);
}

main().catch((err) => { console.error(err.stack || err.message); process.exit(1); });
