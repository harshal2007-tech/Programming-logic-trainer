'use strict';
/**
 * e2e_mobile_adb.js — real-device/emulator proof for the Expo Android app.
 *
 * Drives the installed app through ADB + uiautomator, using the same shared
 * backend as the web app. Requires:
 *   - an emulator/device visible in `adb devices`
 *   - backend running on http://localhost:3000
 *   - a release APK built with EXPO_PUBLIC_API_URL=http://10.0.2.2:3000
 *
 * Run: node tests/e2e_mobile_adb.js [path-to.apk]
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');

const ADB = process.env.ADB || 'adb';
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const PACKAGE = 'com.programminglogictrainer.app';
const APK = process.argv[2] || process.env.MOBILE_APK || path.join(__dirname, '../mobile/android/app/build/outputs/apk/release/app-release.apk');
const stamp = Date.now().toString().slice(-8);
const username = `mobui${stamp}`;
const email = `${username}@example.com`;
const password = 'Mobile1234';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function adb(args, options = {}) {
  return execFileSync(ADB, args, { encoding: options.binary ? 'buffer' : 'utf8', timeout: 60000, ...options });
}

function parseNodes(xml) {
  const nodes = [];
  const nodeRe = /<node\b([^>]*?)\/?>/g;
  let match;
  while ((match = nodeRe.exec(xml))) {
    const attrs = {};
    const attrRe = /([\w:-]+)="([^"]*)"/g;
    let attr;
    while ((attr = attrRe.exec(match[1]))) {
      attrs[attr[1]] = attr[2]
        .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
    }
    const bounds = /\[(\d+),(\d+)\]\[(\d+),(\d+)\]/.exec(attrs.bounds || '');
    if (!bounds) continue;
    nodes.push({
      text: attrs.text || '',
      desc: attrs['content-desc'] || '',
      className: attrs.class || '',
      clickable: attrs.clickable === 'true',
      focused: attrs.focused === 'true',
      x1: Number(bounds[1]), y1: Number(bounds[2]), x2: Number(bounds[3]), y2: Number(bounds[4]),
    });
  }
  return nodes;
}

function dump() {
  let lastError = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      adb(['shell', 'uiautomator', 'dump', '/sdcard/plt-window.xml']);
      const xml = adb(['shell', 'cat', '/sdcard/plt-window.xml']);
      if (xml.includes('<hierarchy')) return parseNodes(xml);
      lastError = new Error('uiautomator returned no hierarchy');
    } catch (err) {
      lastError = err;
    }
    sleepSync(400);
  }
  if (lastError) throw lastError;
  return [];
}

function sleepSync(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function visible(nodes) {
  return nodes.filter((node) => node.x2 > node.x1 && node.y2 > node.y1);
}

function matches(node, needle) {
  return node.text.includes(needle) || node.desc.includes(needle);
}

async function waitForText(needle, timeout = 30000) {
  const start = Date.now();
  let last = [];
  while (Date.now() - start < timeout) {
    try {
      last = visible(dump());
      const hit = last.find((node) => matches(node, needle));
      if (hit) return last;
    } catch (_) { /* UI busy; retry */ }
    await sleep(900);
  }
  const texts = last.map((node) => node.text || node.desc).filter(Boolean).slice(0, 30);
  throw new Error(`Timed out waiting for "${needle}". Visible text: ${texts.join(' | ')}`);
}

async function scrollToText(needle, timeout = 30000) {
  const start = Date.now();
  const { w, h } = screenSize();
  let last = [];
  while (Date.now() - start < timeout) {
    try {
      last = visible(dump());
      if (last.some((node) => matches(node, needle))) return last;
      adb(['shell', 'input', 'swipe', String(Math.round(w / 2)), String(Math.round(h * 0.78)), String(Math.round(w / 2)), String(Math.round(h * 0.30)), '350']);
    } catch (_) { /* UI busy; retry */ }
    await sleep(700);
  }
  const texts = last.map((node) => node.text || node.desc).filter(Boolean).slice(0, 30);
  throw new Error(`Timed out scrolling to "${needle}". Visible text: ${texts.join(' | ')}`);
}

async function scrollToExactText(needle, timeout = 20000) {
  const start = Date.now();
  const { w, h } = screenSize();
  let last = [];
  while (Date.now() - start < timeout) {
    try {
      last = visible(dump());
      if (last.some((node) => node.text === needle || node.desc === needle)) return last;
      adb(['shell', 'input', 'swipe', String(Math.round(w / 2)), String(Math.round(h * 0.78)), String(Math.round(w / 2)), String(Math.round(h * 0.30)), '350']);
    } catch (_) { /* UI busy; retry */ }
    await sleep(700);
  }
  const texts = last.map((node) => node.text || node.desc).filter(Boolean).slice(0, 30);
  throw new Error(`Timed out scrolling to exact text "${needle}". Visible text: ${texts.join(' | ')}`);
}

async function scrollToTop(swipes = 4) {
  const { w, h } = screenSize();
  for (let i = 0; i < swipes; i += 1) {
    adb(['shell', 'input', 'swipe', String(Math.round(w / 2)), String(Math.round(h * 0.30)), String(Math.round(w / 2)), String(Math.round(h * 0.80)), '250']);
    await sleep(300);
  }
}

let screen = null;
function screenSize() {
  if (screen) return screen;
  const out = adb(['shell', 'wm', 'size']);
  const match = /Physical size:\s*(\d+)x(\d+)/.exec(out);
  screen = match ? { w: Number(match[1]), h: Number(match[2]) } : { w: 1080, h: 2400 };
  return screen;
}

function tapNode(node) {
  const x = Math.round((node.x1 + node.x2) / 2);
  const y = Math.round((node.y1 + node.y2) / 2);
  adb(['shell', 'input', 'tap', String(x), String(y)]);
}

async function tapText(needle, { timeout = 20000, last = false, exact = false } = {}) {
  await waitForText(needle, timeout);
  const { w, h } = screenSize();
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const nodes = visible(dump()).filter((node) => (
      exact ? node.text === needle || node.desc === needle : matches(node, needle)
    ));
    if (!nodes.length) {
      await sleep(500);
      continue;
    }
    const target = last ? nodes.sort((a, b) => b.y1 - a.y1)[0] : nodes[0];
    const centerY = (target.y1 + target.y2) / 2;
    if (centerY > 100 && centerY < h - 180) {
      tapNode(target);
      await sleep(350);
      return;
    }
    const x = Math.round(w / 2);
    if (centerY >= h - 180) {
      adb(['shell', 'input', 'swipe', String(x), String(Math.round(h * 0.78)), String(x), String(Math.round(h * 0.32)), '350']);
    } else {
      adb(['shell', 'input', 'swipe', String(x), String(Math.round(h * 0.32)), String(x), String(Math.round(h * 0.78)), '350']);
    }
    await sleep(500);
  }
  throw new Error(`Could not scroll "${needle}" into view`);
}

function tapEdit(index = 0) {
  const edits = visible(dump()).filter((node) => node.className.endsWith('EditText'));
  if (!edits[index]) throw new Error(`EditText ${index} not found (found ${edits.length})`);
  tapNode(edits[index]);
  return edits[index];
}

function typeText(value) {
  adb(['shell', 'input', 'text', value]);
}

function key(code) {
  adb(['shell', 'input', 'keyevent', String(code)]);
}

function edits() {
  return visible(dump()).filter((node) => node.className.endsWith('EditText'));
}

async function fillEdit(index, value) {
  tapEdit(index);
  await sleep(450);
  let fields = edits();
  if (!fields[index]?.focused) {
    // The keyboard may have shifted the form; tap the freshly dumped bounds.
    if (!fields[index]) throw new Error(`EditText ${index} disappeared after focus`);
    tapNode(fields[index]);
    await sleep(450);
    fields = edits();
  }
  if (!fields[index]?.focused) {
    throw new Error(`EditText ${index} did not take focus (focused=${fields[index]?.focused})`);
  }
  typeText(value);
  await sleep(350);
  key(4); // close the keyboard so the next field's bounds are stable
  await sleep(650);
}

function screenshot(name) {
  const out = path.join(__dirname, name);
  fs.writeFileSync(out, adb(['exec-out', 'screencap', '-p'], { binary: true }));
  return out;
}

async function api(pathname, token, options = {}) {
  const res = await fetch(BASE + pathname, {
    ...options,
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': `198.51.100.${1 + Math.floor(Math.random() * 200)}`,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${pathname} -> ${res.status}: ${body?.error || 'request failed'}`);
  return body;
}

(async () => {
  const shots = [];
  try {
    if (!fs.existsSync(APK)) throw new Error(`APK not found: ${APK}`);
    console.log(`Installing ${APK}`);
    adb(['install', '-r', APK], { timeout: 180000 });
    const versionDump = adb(['shell', 'dumpsys', 'package', PACKAGE]);
    const versionName = /versionName=([^\s]+)/.exec(versionDump)?.[1] || 'unknown';
    const versionCode = /versionCode=(\d+)/.exec(versionDump)?.[1] || 'unknown';
    console.log(`ok - installed ${PACKAGE} versionName=${versionName} versionCode=${versionCode}`);

    adb(['shell', 'logcat', '-c']);
    adb(['shell', 'am', 'force-stop', PACKAGE]);
    adb(['shell', 'am', 'start', '-n', `${PACKAGE}/.MainActivity`]);
    await waitForText('Welcome back', 45000);
    shots.push(screenshot('mobile-login.png'));
    console.log('ok - app launches to the sign-in screen');

    // ---- registration through the real UI ---------------------------------
    await tapText('Create account');
    await waitForText('Create your account');
    await fillEdit(0, username);
    await fillEdit(1, email);
    await fillEdit(2, password);
    await tapText('Create account', { last: true });
    await waitForText('Your languages', 45000);
    shots.push(screenshot('mobile-dashboard.png'));
    console.log('ok - registration and dashboard work against the shared backend');

    // ---- seed a deterministic Java program via the same mobile API ---------
    const login = await api('/api/auth/mobile-login', null, {
      method: 'POST',
      body: JSON.stringify({ usernameOrEmail: username, password, label: 'adb-e2e' }),
    });
    const token = login.token;
    const language = await api('/api/languages/java');
    const topic = language.topics[0];
    const topicDetail = await api(`/api/topics/${topic.id}`);
    const question = topicDetail.questions[0];
    const wsPayload = await api(`/api/workspaces/question/${question.id}`, token);
    const workspace = wsPayload.workspace;
    const entry = workspace.files.find((file) => file.id === workspace.entryFileId) || workspace.files[0];
    const className = entry.path.split('/').pop().replace(/\.java$/i, '');
    const code = `public class ${className} {\n  public static void main(String[] args) {\n    System.out.println("mobile-ok");\n  }\n}\n`;
    await api(`/api/workspaces/${workspace.id}/files/${entry.id}`, token, {
      method: 'PUT',
      body: JSON.stringify({ content: code }),
    });
    console.log(`ok - seeded ${question.id} (${entry.path}) through the mobile bearer API`);

    // ---- navigate Home -> Java -> topic -> question -----------------------
    await tapText('Open Java', { exact: true });
    await waitForText(topic.name, 30000);
    shots.push(screenshot('mobile-topics.png'));
    await tapText(topic.name);
    await waitForText(question.title, 30000);
    await tapText(question.title);
    await scrollToText('Code editor', 30000);
    await scrollToText('Code editor for', 20000);
    shots.push(screenshot('mobile-editor.png'));
    console.log('ok - language, topic and question screens render');

    // ---- run real server-side code ----------------------------------------
    await scrollToText('▶ Run', 20000);
    await tapText('▶ Run');
    await scrollToText('mobile-ok', 60000);
    shots.push(screenshot('mobile-run.png'));
    console.log('ok - Run executes on the server and prints the expected output');

    // ---- quiz --------------------------------------------------------------
    for (let i = 0; i < 3; i += 1) { key(4); await sleep(700); }
    await waitForText('Your languages', 20000);
    await tapText('Quiz arena');
    await waitForText('1. Language', 30000);
    await scrollToText('Start quiz', 20000);
    await tapText('Start quiz');
    await waitForText('Question 1 of 10', 30000);
    for (let i = 0; i < 10; i += 1) {
      await waitForText(`Question ${i + 1} of 10`, 20000);
      await scrollToExactText('A', 20000);
      await tapText('A', { exact: true });
      // Practice mode reveals the explanation as soon as an option is chosen.
      await scrollToText('Common misconception', 20000);
      if (i === 0) {
        await scrollToText('Mark for review', 20000);
        await tapText('Mark for review');
        await waitForText('Marked for review', 10000);
      }
      if (i < 9) {
        await scrollToText('Next', 20000);
        await tapText('Next');
        await scrollToTop();
      } else {
        await scrollToText('Submit quiz', 20000);
        await tapText('Submit quiz');
      }
    }
    await waitForText('Submit quiz?', 20000);
    await tapText('SUBMIT', { exact: true, last: true });
    await waitForText('Quiz result', 30000);
    await scrollToText('Correct answer:', 45000);
    shots.push(screenshot('mobile-quiz.png'));
    console.log('ok - quiz setup, practice feedback, mark-for-review, submit confirmation, server grading and review render');

    // ---- sign out ----------------------------------------------------------
    // The app-level hardware-back handler pops the quiz screen back to home.
    key(4); await sleep(900);
    await waitForText('Your languages', 20000);
    await tapText('Sign out');
    await waitForText('Welcome back', 20000);
    shots.push(screenshot('mobile-signout.png'));
    console.log('ok - sign out returns to the auth screen');

    const appPid = adb(['shell', 'pidof', PACKAGE]).trim();
    const logcat = appPid
      ? adb(['shell', 'logcat', '-d', '--pid', appPid])
      : adb(['shell', 'logcat', '-d', '-t', '600']);
    const fatal = logcat.split(/\r?\n/).filter((line) => /FATAL EXCEPTION|E AndroidRuntime/.test(line));
    if (fatal.length) {
      throw new Error(`Android runtime failure in logcat:\n${fatal.slice(0, 8).join('\n')}`);
    }
    console.log(`ok - logcat for pid ${appPid || 'n/a'} contains no FATAL EXCEPTION or E AndroidRuntime entries`);

    console.log(JSON.stringify({ ok: true, username, package: PACKAGE, versionName, versionCode, screenshots: shots }, null, 2));
  } catch (err) {
    try { screenshot('mobile-failure.png'); } catch (_) { /* ignore */ }
    console.error('FAIL:', err.message);
    process.exitCode = 1;
  } finally {
    try { adb(['shell', 'am', 'force-stop', PACKAGE]); } catch (_) { /* ignore */ }
    try {
      const db = new DatabaseSync(path.join(__dirname, '../data/app.db'));
      db.exec('PRAGMA foreign_keys = ON;');
      const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
      if (row) db.prepare('DELETE FROM users WHERE id = ?').run(row.id);
      db.close();
    } catch (err) {
      console.warn('cleanup warning:', err.message);
    }
  }
})();
