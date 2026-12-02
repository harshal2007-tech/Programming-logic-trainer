'use strict';
/**
 * ui.test.js — static guards for the web shell.
 *
 * These are deliberately cheap: they catch a removed route, a broken nav link
 * or an invented support address before a browser test is needed. Behaviour is
 * verified in tests/e2e_ide_quiz.js.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '../..');
const appJs = fs.readFileSync(path.join(root, 'frontend/v2/app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'frontend/v2/index.html'), 'utf8');
const serverJs = fs.readFileSync(path.join(root, 'backend/src/index.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

test('the About page is routed, linked and served', () => {
  assert.match(serverJs, /app\.get\('\/about'/);
  assert.match(appJs, /path === '\/about'/);
  assert.match(appJs, /async function aboutView/);
  assert.match(appJs, /href="\/about" data-link/);
});

test('About content reads the real version and invents no contact address', () => {
  assert.match(appJs, /stats\?\.version/);
  assert.ok(pkg.version, 'package.json must declare a version');
  assert.doesNotMatch(appJs, /mailto:/);
  const start = appJs.indexOf('async function aboutView');
  const end = appJs.indexOf('/* ---------------- auth');
  assert.ok(start > 0 && end > start, 'aboutView must be present before the auth section');
  const aboutBlock = appJs.slice(start, end);
  assert.doesNotMatch(aboutBlock, /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, 'About must not fabricate an email address');
  assert.match(aboutBlock, /self-hosted build/);
});

test('the shell exposes a skip link and accessible primary navigation', () => {
  assert.match(indexHtml, /class="skip-link" href="#app"/);
  assert.match(appJs, /<nav class="nav" id="main-nav" aria-label="Primary">/);
  assert.match(appJs, /aria-expanded="false"/);
  assert.match(appJs, /aria-current="page"/);
});

test('the editor documents its keyboard shortcuts in the UI', () => {
  assert.match(appJs, /id="shortcuts-btn"/);
  assert.match(appJs, /function showShortcuts/);
  assert.match(appJs, /Ctrl \+ Shift \+ Enter/);
  assert.match(appJs, /dialog\.id = 'shortcuts-dialog'/);
});
