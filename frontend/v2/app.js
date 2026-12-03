'use strict';

/* Programming Logic Trainer — frontend v2 (vanilla SPA).
   Uses the existing Express API; never trusts the client for authorisation. */

const app = document.getElementById('app');
const topbar = document.getElementById('topbar');
const footer = document.getElementById('footer');
const toastEl = document.getElementById('toast');

const state = {
  user: null,
  stats: null,
  bookmarks: new Set(),
  bookmarkRows: [],
  editor: null,
  editorQuestion: null,
  dirty: false,
  lastEditAt: 0,
  lastSavedAt: 0,
  aiMessages: [],
  routeToken: 0,
  keyCleanup: null,
  // Multi-file IDE state
  workspace: null,
  workspaceFiles: [],
  activeFileId: null,
  openFileIds: [],
  fileModels: new Map(),
  fileDirty: new Set(),
  fileSaveChains: new Map(),
  fileViewStates: new Map(),
  saveTimer: null,
  lastRun: null,
  lastSubmit: null,
  lastResult: null,
  execution: null,
  unloadBound: false,
  quiz: null,
  quizTimer: null,
  quizSetup: null,
  quizCatalog: null,
  quizStats: null,
};

const LANG_NAMES = { java: 'Java', python: 'Python', c: 'C', cpp: 'C++' };
const LANG_CLASS = { java: 'lang-java', python: 'lang-python', c: 'lang-c', cpp: 'lang-cpp' };
const LANG_MARK = { java: 'J', python: 'Py', c: 'C', cpp: 'C++' };
const LANG_LOGO = { java: 'java', python: 'python', c: 'c', cpp: 'cplusplus' };
const LEVEL_LABEL = { 1: 'Level 1', 2: 'Level 2', 3: 'Level 3' };

// Only the four languages that actually ship in this build. The About page is
// a factual description of the running app, not marketing copy.
const ABOUT_LANGUAGE_NOTES = {
  java: 'Statically typed, compiled with javac and run on the JVM. The main track for types, methods, classes and objects.',
  python: 'Readable and dynamically typed. Runs on the local CPython interpreter and is the gentlest first language here.',
  c: 'Procedural and close to the machine. Compiled with gcc; a practical place to meet pointers and manual memory.',
  cpp: 'C with classes, templates and the STL. Compiled as C++14 with g++.',
};

const SHORTCUTS = [
  ['Ctrl + Enter', 'Run the active file. Type input live in the console while it runs.'],
  ['Ctrl + Shift + Enter', 'Submit the project against all public and hidden tests.'],
  ['Ctrl + S', 'Save the active file immediately.'],
  ['Ctrl + Alt + N', 'Create a new file in the project.'],
  ['Shift + Alt + F', 'Format the active file.'],
  ['Ctrl + Space', 'Open Monaco completions and snippets.'],
  ['Tab / Shift + Tab', 'Indent or outdent the selected lines.'],
];

/* ---------------- utilities ---------------- */
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}
function langLogoHtml(id) {
  const file = LANG_LOGO[id];
  if (!file) return esc(LANG_MARK[id] || '?');
  return `<img class="lang-logo" src="/assets/logos/${file}.svg" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
}
window.PLT_LangLogo = langLogoHtml;
function title(text) { document.title = text ? `${text} · Programming Logic Trainer` : 'Programming Logic Trainer'; }
function pct(part, total) { return total > 0 ? Math.round((part / total) * 100) : 0; }
function fmtDate(ts) {
  if (!ts) return '—';
  try { return new Date(Number(ts)).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); }
  catch (_) { return '—'; }
}
function fmtTime(ts) {
  if (!ts) return '';
  try { return new Date(Number(ts)).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }); }
  catch (_) { return ''; }
}
function timeAgo(ts) {
  if (!ts) return '';
  const diff = Date.now() - Number(ts);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
function levelBadge(level) {
  const cls = level === 1 ? 'badge-l1' : level === 2 ? 'badge-l2' : 'badge-l3';
  return `<span class="badge ${cls}">L${Number(level)}</span>`;
}
function statusMeta(status) {
  if (status === 'completed') return { cls: 'status-completed', icon: '✓', label: 'Completed' };
  if (status === 'revealed_solution') return { cls: 'status-revealed_solution', icon: '◉', label: 'Solution seen' };
  if (status === 'attempted') return { cls: 'status-attempted', icon: '…', label: 'Attempted' };
  return { cls: 'status-none', icon: '·', label: 'Not started' };
}
// Evaluator verdicts (canonical and legacy persisted values) -> readable labels.
const SUBMISSION_STATUS = {
  accepted: { label: 'Accepted', cls: 'badge-green' },
  wrong_answer: { label: 'Wrong Answer', cls: 'badge-l2' },
  failed: { label: 'Wrong Answer', cls: 'badge-l2' },
  compile_error: { label: 'Compilation Error', cls: 'badge-l3' },
  runtime_error: { label: 'Runtime Error', cls: 'badge-l3' },
  memory_limit_exceeded: { label: 'Memory Limit Exceeded', cls: 'badge-l3' },
  output_limit_exceeded: { label: 'Output Limit Exceeded', cls: 'badge-l3' },
  time_limit_exceeded: { label: 'Time Limit Exceeded', cls: 'badge-l3' },
  timeout: { label: 'Time Limit Exceeded', cls: 'badge-l3' },
  error: { label: 'Internal Error', cls: 'badge-l3' },
};
function submissionStatusMeta(status) {
  return SUBMISSION_STATUS[status] || { label: status || 'Unknown', cls: 'badge-l2' };
}
function toast(message, kind = 'ok') {
  toastEl.textContent = message;
  toastEl.className = `toast show ${kind === 'err' ? 'err' : 'ok'}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toastEl.className = 'toast'; }, 3800);
}

/* Password field with an accessible show/hide control. The button sits inside
   the input, never submits the form, and returns focus to the field. */
const PASSWORD_EYE_ICONS = `
  <svg class="icon-eye" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <path d="M2.06 12.35a1 1 0 0 1 0-.7C3.7 7.6 7.5 4.5 12 4.5s8.3 3.1 9.94 7.15a1 1 0 0 1 0 .7C20.3 16.4 16.5 19.5 12 19.5s-8.3-3.1-9.94-7.15Z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
  <svg class="icon-eye-off" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" hidden>
    <path d="m3 3 18 18"/>
    <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
    <path d="M9.9 5.1A10.6 10.6 0 0 1 12 4.5c4.5 0 8.3 3.1 9.94 7.15a1 1 0 0 1 0 .7 12.4 12.4 0 0 1-3.2 4.3"/>
    <path d="M6.6 6.6a12.6 12.6 0 0 0-4.54 5.05 1 1 0 0 0 0 .7C3.7 16.4 7.5 19.5 12 19.5c1.4 0 2.7-.3 3.9-.8"/>
  </svg>`;

function passwordInput(id, autocomplete, attrs = '') {
  return `<div class="password-wrap">
    <input class="input" id="${id}" name="${id}" type="password" autocomplete="${autocomplete}" required${attrs ? ` ${attrs}` : ''}>
    <button class="password-toggle" type="button" data-password-toggle="${id}" aria-controls="${id}" aria-label="Show password" aria-pressed="false" title="Show password">${PASSWORD_EYE_ICONS}</button>
  </div>`;
}

function wirePasswordToggles(root = document) {
  root.querySelectorAll('[data-password-toggle]').forEach((button) => {
    const input = document.getElementById(button.dataset.passwordToggle);
    if (!input) return;
    const eye = button.querySelector('.icon-eye');
    const eyeOff = button.querySelector('.icon-eye-off');
    const setVisible = (visible) => {
      input.type = visible ? 'text' : 'password';
      const label = visible ? 'Hide password' : 'Show password';
      button.setAttribute('aria-label', label);
      button.setAttribute('title', label);
      button.setAttribute('aria-pressed', String(visible));
      if (eye) eye.toggleAttribute('hidden', visible);
      if (eyeOff) eyeOff.toggleAttribute('hidden', !visible);
    };
    // Keep focus in the field when the control is clicked with a pointer.
    button.addEventListener('mousedown', (event) => event.preventDefault());
    button.addEventListener('click', (event) => {
      event.preventDefault();
      setVisible(input.type === 'password');
      input.focus({ preventScroll: true });
      const end = input.value.length;
      try { input.setSelectionRange(end, end); } catch (_) { /* unsupported type */ }
    });
    setVisible(false);
  });
}

async function api(path, options = {}) {
  const opts = { credentials: 'same-origin', ...options };
  if (opts.body !== undefined && typeof opts.body !== 'string') {
    opts.headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    opts.body = JSON.stringify(opts.body);
  }
  const res = await fetch(`/api${path}`, opts);
  let data = null;
  const type = res.headers.get('content-type') || '';
  if (type.includes('application/json')) data = await res.json().catch(() => null);
  else data = await res.text().catch(() => '');
  if (!res.ok) {
    const err = new Error((data && data.error) || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function navigate(path, replace = false) {
  if (!path) return;
  if (replace) history.replaceState({}, '', path);
  else if (location.pathname + location.search !== path) history.pushState({}, '', path);
  route();
}

function requireAuth() {
  if (state.user) return true;
  const next = location.pathname + location.search;
  navigate(`/login?next=${encodeURIComponent(next)}`, true);
  return false;
}

/* ---------------- shell ---------------- */
function brandHtml() {
  return `<a class="brand" href="/" data-link>
    <span class="brand-mark"><img class="brand-logo" src="/assets/plt-mark.svg" alt="" width="38" height="38" decoding="async"></span>
    <span>Programming Logic Trainer<small>Build logic · master basics</small></span>
  </a>`;
}

function renderTopbar() {
  const path = location.pathname;
  const active = (prefix) => (prefix === '/' ? path === '/' : path.startsWith(prefix)) ? 'active' : '';
  const current = (prefix) => (prefix === '/' ? path === '/' : path.startsWith(prefix)) ? 'aria-current="page"' : '';
  const user = state.user;
  topbar.innerHTML = `
    ${brandHtml()}
    <button class="menu-btn" id="menu-toggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="main-nav">☰</button>
    <nav class="nav" id="main-nav" aria-label="Primary">
      <a class="nav-link ${active('/dashboard')}" href="/dashboard" ${current('/dashboard')} data-link>Dashboard</a>
      ${user ? `<a class="nav-link ${active('/arena')}" href="/arena" ${current('/arena')} data-link>Game Arena</a>` : ''}
      ${user ? `<a class="nav-link ${active('/quiz')}" href="/quiz" ${current('/quiz')} data-link>Quiz</a>` : ''}
      ${user ? `<a class="nav-link ${active('/progress')}" href="/progress" ${current('/progress')} data-link>Progress</a>` : ''}
      <a class="nav-link ${active('/compare')}" href="/compare" ${current('/compare')} data-link>Compare</a>
      <a class="nav-link ${active('/about')}" href="/about" ${current('/about')} data-link>About</a>
      ${user ? `<a class="nav-link ${active('/profile')}" href="/profile" ${current('/profile')} data-link>Profile</a>` : ''}
      ${user && user.role === 'admin' ? `<a class="nav-link ${active('/admin')}" href="/admin" ${current('/admin')} data-link>Admin</a>` : ''}
      <a class="nav-link" href="/#languages" data-link>Languages</a>
    </nav>
    <div class="top-actions">
      ${user ? `
        <a class="user-chip" href="/profile" data-link title="Open profile">
          <span class="avatar">${esc((user.username || 'U').slice(0, 1).toUpperCase())}</span>
          <span class="name">${esc(user.username)}</span>
        </a>
        <button class="btn btn-ghost btn-sm" id="logout-btn">Sign out</button>
      ` : `
        <a class="btn btn-ghost btn-sm" href="/login" data-link>Sign in</a>
        <a class="btn btn-primary btn-sm" href="/register" data-link>Get started</a>
      `}
    </div>`;
  const menu = document.getElementById('menu-toggle');
  if (menu) {
    menu.addEventListener('click', () => {
      const nav = document.getElementById('main-nav');
      const open = Boolean(nav?.classList.toggle('open'));
      menu.setAttribute('aria-expanded', String(open));
    });
  }
  const logout = document.getElementById('logout-btn');
  if (logout) logout.addEventListener('click', doLogout);
}

function renderFooter() {
  footer.innerHTML = `<div class="footer-inner">
    <div class="row">${brandHtml()}</div>
    <div class="row wrap" style="gap:16px">
      <a href="/#languages" data-link>Languages</a>
      <a href="/dashboard" data-link>Dashboard</a>
      <a href="/arena" data-link>Game Arena</a>
      <a href="/quiz" data-link>Quiz</a>
      <a href="/progress" data-link>Progress</a>
      <a href="/compare" data-link>Compare</a>
      <a href="/about" data-link>About</a>
      <a href="/profile" data-link>Profile</a>
      <span>Local execution · SQLite persistence</span>
    </div>
  </div>`;
}

async function doLogout() {
  try { await api('/auth/logout', { method: 'POST' }); } catch (_) {}
  state.user = null;
  state.bookmarks = new Set();
  state.bookmarkRows = [];
  renderTopbar();
  toast('Signed out.');
  navigate('/');
}

async function refreshSession() {
  try {
    const data = await api('/auth/me');
    state.user = data.user || null;
    if (state.user) await refreshBookmarks();
    if (state.user && window.PLT_Audio) window.PLT_Audio.syncFromServer();
  } catch (_) {
    state.user = null;
  }
  renderTopbar();
}

async function refreshBookmarks() {
  if (!state.user) { state.bookmarks = new Set(); state.bookmarkRows = []; return; }
  try {
    state.bookmarkRows = await api('/bookmarks');
    state.bookmarks = new Set(state.bookmarkRows.map((row) => row.id));
  } catch (_) {
    state.bookmarks = new Set();
    state.bookmarkRows = [];
  }
}

/* ---------------- routing ---------------- */
function stopQuizTimer() {
  if (state.quizTimer) { clearInterval(state.quizTimer); state.quizTimer = null; }
}

function cleanupQuestion() {
  stopQuizTimer();
  stopActiveExecution({ silent: true });
  if (state.saveTimer) { clearTimeout(state.saveTimer); state.saveTimer = null; }
  // Flush unsaved workspace files with keepalive so a navigation or tab close
  // cannot silently lose edits. The explicit beforeunload warning still runs
  // for a real browser close.
  if (state.workspace && state.fileDirty.size) {
    for (const fileId of state.fileDirty) {
      const model = state.fileModels.get(fileId);
      if (!model) continue;
      try {
        fetch(`/api/workspaces/${encodeURIComponent(state.workspace.id)}/files/${encodeURIComponent(fileId)}`, {
          method: 'PUT', credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: model.getValue() }), keepalive: true,
        }).catch(() => {});
      } catch (_) {}
    }
  }
  if (state.editor) {
    try { state.editor.dispose(); } catch (_) {}
  }
  for (const model of state.fileModels.values()) {
    try { model.dispose(); } catch (_) {}
  }
  state.fileModels.clear();
  state.fileDirty.clear();
  state.fileSaveChains.clear();
  state.fileViewStates.clear();
  if (state.keyCleanup) {
    document.removeEventListener('keydown', state.keyCleanup);
    state.keyCleanup = null;
  }
  state.editor = null;
  state.editorQuestion = null;
  state.dirty = false;
  state.workspace = null;
  state.workspaceFiles = [];
  state.activeFileId = null;
  state.openFileIds = [];
  state.lastRun = null;
  state.lastSubmit = null;
  state.lastResult = null;
  state.execution = null;
  state.quiz = null;
  state.aiMessages = [];
}

async function route() {
  cleanupQuestion();
  if (window.PLT_Arena) window.PLT_Arena.cleanup();
  if (window.PLT_Game) window.PLT_Game.cleanup();
  const token = ++state.routeToken;
  document.getElementById('main-nav')?.classList.remove('open');
  document.getElementById('menu-toggle')?.setAttribute('aria-expanded', 'false');
  const path = location.pathname.replace(/\/+$/, '') || '/';
  window.scrollTo({ top: 0, behavior: 'auto' });
  try {
    if (path === '/') return await landingView(token);
    if (path === '/login') return await authView('login', token);
    if (path === '/register') return await authView('register', token);
    if (path === '/dashboard') return await dashboardView(token);
    if (path === '/arena') {
      const online = new URLSearchParams(location.search).get('online') === '1';
      if (online && window.PLT_Arena) return await window.PLT_Arena.view(token);
      if (window.PLT_Game) return await window.PLT_Game.view(token);
      return await window.PLT_Arena.view(token);
    }
    const gameMatch = path.match(/^\/arena\/game\/([^/]+)$/);
    if (gameMatch) return await window.PLT_Game.gameView(decodeURIComponent(gameMatch[1]), token);
    if (path === '/arena/daily') return await window.PLT_Game.dailyView(null, token);
    if (path === '/arena/daily/history') return await window.PLT_Game.dailyHistoryView(token);
    const dailyMatch = path.match(/^\/arena\/daily\/([^/]+)$/);
    if (dailyMatch) return await window.PLT_Game.dailyView(decodeURIComponent(dailyMatch[1]), token);
    const arenaRoom = path.match(/^\/arena\/room\/([^/]+)$/);
    if (arenaRoom) return await window.PLT_Arena.roomView(decodeURIComponent(arenaRoom[1]), token);
    if (path === '/quiz') return await quizView(token);
    if (path === '/progress') return await progressView(token);
    if (path === '/compare') return await compareView(token);
    if (path === '/about') return await aboutView(token);
    if (path === '/profile') return await profileView(token);
    if (path === '/admin') return await adminView(token);
    const lang = path.match(/^\/l\/([^/]+)$/);
    if (lang) return await languageView(decodeURIComponent(lang[1]), token);
    const topic = path.match(/^\/t\/([^/]+)$/);
    if (topic) return await topicView(decodeURIComponent(topic[1]), token);
    const question = path.match(/^\/q\/([^/]+)$/);
    if (question) return await questionView(decodeURIComponent(question[1]), token);
    renderNotFound();
  } catch (err) {
    if (token !== state.routeToken) return;
    renderError(err);
  }
}

/* ---------------- landing ---------------- */
async function landingView(token) {
  title('');
  let stats = state.stats;
  try { if (!stats) stats = state.stats = await api('/stats'); } catch (_) {}
  if (token !== state.routeToken) return;
  const totals = stats?.totals || { topics: 0, questions: 0, verified: 0 };
  const languages = stats?.languages || [];
  const cta = state.user ? '/dashboard' : '/register';
  app.innerHTML = `<div class="view">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow"><span class="dot"></span> 4 languages · execution-verified exercises</span>
        <h1>Build your logic.<br><span class="grad">Master the basics.</span></h1>
        <p class="lead">A beginner-first trainer for Java, Python, C and C++. Solve short, focused problems in a real editor, run them on a real compiler, and learn from progressive hints and bilingual explanations. The later levels bridge those fundamentals into beginner DSA ideas such as two pointers, frequency counting and simple recursion.</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="${cta}" data-link>${state.user ? 'Continue learning' : 'Start practising free'}</a>
          <a class="btn btn-ghost btn-lg" href="/#languages" data-link>Explore languages</a>
        </div>
        <div class="hero-stats">
          <div class="hero-stat"><strong>${totals.topics}</strong><span>topics</span></div>
          <div class="hero-stat"><strong>${totals.questions}</strong><span>exercises</span></div>
          <div class="hero-stat"><strong>${totals.verified}</strong><span>execution-verified</span></div>
          <div class="hero-stat"><strong>EN + हिं</strong><span>explanations</span></div>
        </div>
      </div>
      <div class="hero-art">
        <div class="code-window">
          <div class="code-top"><i></i><i></i><i></i><span>Fibonacci.java</span></div>
          <div class="code-body">
            <span class="ln"><span class="kw">public class</span> Fibonacci {</span>
            <span class="ln">  <span class="kw">static int</span> fib(<span class="kw">int</span> n) {</span>
            <span class="ln">    <span class="kw">if</span> (n &lt;= <span class="num">1</span>) <span class="kw">return</span> n;</span>
            <span class="ln">    <span class="kw">return</span> fib(n-<span class="num">1</span>) + fib(n-<span class="num">2</span>);</span>
            <span class="ln">  }</span>
            <span class="ln">  <span class="kw">public static void</span> main(String[] a) {</span>
            <span class="ln">    System.out.println(fib(<span class="num">7</span>)); <span class="cm">// 13</span></span>
            <span class="ln">  }</span>
            <span class="ln">}</span>
            <span class="ln"><span class="pass">✓ compiled · 4/4 tests passed</span></span>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="languages">
      <div class="section-head">
        <div><h2>Pick your language</h2><p>Each track is a guided path from variables to recursion and OOP.</p></div>
        <span class="badge badge-green">${totals.verified} verified solutions</span>
      </div>
      <div class="lang-grid">
        ${languages.map((lang) => `
          <a class="lang-card" href="/l/${esc(lang.id)}" data-link>
            <span class="lang-mark ${LANG_CLASS[lang.id] || 'lang-c'}">${langLogoHtml(lang.id)}</span>
            <h3>${esc(lang.name)}</h3>
            <p>${esc(lang.description || '')}</p>
            <div class="lang-meta"><span><strong>${lang.topics}</strong> topics</span><span><strong>${lang.questions}</strong> exercises</span></div>
            <span class="lang-link">Open track <span>→</span></span>
          </a>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><div><h2>Built for real understanding</h2><p>No multiple-choice guessing. You write, compile and fix actual programs.</p></div></div>
      <div class="feature-grid">
        <div class="feature"><div class="feature-icon">⌘</div><h3>Real compilers, real results</h3><p>Java and Python run locally. C and C++ use a local compiler when allowed, with a sandboxed remote fallback if the host blocks fresh executables. You always see real compiler output.</p></div>
        <div class="feature"><div class="feature-icon">◎</div><h3>Progressive hints</h3><p>Hints unlock one step at a time, so you get unstuck without losing the learning moment.</p></div>
        <div class="feature"><div class="feature-icon">文</div><h3>English + Hindi</h3><p>Every solution includes an English and a Hindi explanation of the key idea and the common trap.</p></div>
        <div class="feature"><div class="feature-icon">⌁</div><h3>Autosaved drafts</h3><p>Your editor is saved about once a minute and restored when you return to a question.</p></div>
        <div class="feature"><div class="feature-icon">☆</div><h3>Progress & bookmarks</h3><p>Completed, attempted and bookmarked questions are persisted in the database, not just in your browser.</p></div>
        <div class="feature"><div class="feature-icon">◈</div><h3>AI tutor, optional</h3><p>Ask for a nudge using the real compiler output. When no AI key is configured, the built-in offline guidance still works.</p></div>
      </div>
    </section>

    <div class="cta">
      <div><h2>Ready to build the habit?</h2><p>Start with one small program today. The first level is deliberately gentle.</p></div>
      <a class="btn btn-primary btn-lg" href="${cta}" data-link>${state.user ? 'Go to dashboard' : 'Create your free account'}</a>
    </div>
  </div>`;
  if (location.hash) {
    setTimeout(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  }
}

/* ---------------- about ---------------- */
async function aboutView(token) {
  title('About');
  let stats = state.stats;
  try { if (!stats) stats = state.stats = await api('/stats'); } catch (_) {}
  if (token !== state.routeToken) return;

  const totals = stats?.totals || null;
  const version = stats?.version || null;
  const game = stats?.game || null;
  const number = (value) => (value == null ? '—' : Number(value).toLocaleString());
  const languages = (stats?.languages || []).filter((lang) => ABOUT_LANGUAGE_NOTES[lang.id]);
  const cards = languages.length
    ? languages
    : Object.keys(ABOUT_LANGUAGE_NOTES).map((id) => ({ id, name: LANG_NAMES[id] }));
  const cta = state.user ? '/dashboard' : '/register';

  app.innerHTML = `<div class="view about-view">
    <div class="page-head">
      <div>
        <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>About</span></div>
        <h1>About Programming Logic Trainer</h1>
        <p>A beginner-first programming practice app with real execution, structured quizzes and a solo or same-device Game Arena.</p>
      </div>
      <a class="btn btn-primary" href="${cta}" data-link>${state.user ? 'Back to dashboard' : 'Create a free account'}</a>
    </div>

    <section class="panel about-summary" aria-labelledby="about-summary-title">
      <h2 id="about-summary-title">This build at a glance</h2>
      <div class="about-stats">
        <div><strong>${number(totals?.topics)}</strong><span>topics</span></div>
        <div><strong>${number(totals?.questions)}</strong><span>practice exercises</span></div>
        <div><strong>${number(totals?.verified)}</strong><span>execution-verified exercises</span></div>
        <div><strong>${number(game?.catalogue)}</strong><span>Game Arena questions</span></div>
        <div><strong>${cards.length}</strong><span>languages</span></div>
        <div><strong>${version ? `v${esc(version)}` : 'Not reported'}</strong><span>version served here</span></div>
      </div>
      <p class="tiny muted mt-2">These counts come from this instance's database and the running server's package metadata. The Game Arena count includes verified quiz, practice and Arena questions available to the selector; it is not a claim about a different release.</p>
    </section>

    <div class="about-purpose mt-2">
      <section class="panel" aria-labelledby="about-what-title">
        <span class="eyebrow">What it is</span>
        <h2 id="about-what-title" class="mt-2">A practice environment, not a video course</h2>
        <p>Programming Logic Trainer is a self-hosted learning app for people who are starting to program. You read a short problem, write a real program in a local Monaco editor, and run it on a real compiler or interpreter. The server grades the program by running it against deterministic tests, so the result is based on behaviour rather than on matching a reference file.</p>
        <p>The app also contains a structured multiple-choice quiz bank and the <strong>Programming Game Arena</strong>, a five-round game for solo play or 2–4 people sharing one device. Accounts, drafts, attempts, game sessions and question history are stored in the server's SQLite database.</p>
        <p>The content is designed as a <strong>bridge from programming fundamentals to beginner DSA</strong>. Early questions build variables, conditions, loops and input/output; later ones combine those ideas into arrays, strings, searching, sorting, frequency counting, two pointers, matrices and simple recursion. It is not a competitive-programming ladder and not a LeetCode clone. The bridge questions are original work written for this app; public topic and problem-title references are kept in internal metadata only, with no copied statements, editorials or solutions, and no affiliation with any third-party course or sheet.</p>
      </section>
      <section class="panel" aria-labelledby="about-why-title">
        <span class="eyebrow">Why it exists</span>
        <h2 id="about-why-title" class="mt-2">Make the evidence visible</h2>
        <p>Beginner resources often give an answer without showing how it was checked, or hide the compiler behind a simplified checker. That makes it hard to learn from failure. This app keeps the evidence in view: the exact input, the expected output, the compiler diagnostic, the failing test and a short explanation.</p>
        <p>It is intentionally small and local-first. There is no feed, no streak pressure and no invented progress. If a game is abandoned, it is not counted. If a solution is revealed, that is recorded. If a filtered question pool runs out, the Arena says so instead of pretending every question is new.</p>
      </section>
    </div>

    <section class="panel mt-2" aria-labelledby="about-audience-title">
      <h2 id="about-audience-title">Who it is for</h2>
      <div class="about-audience">
        <div><span class="about-audience-icon">01</span><h3>First-time programmers</h3><p>Start at Level 1 with variables, conditions, loops and simple input/output. The four language tracks share the same beginner-friendly progression.</p></div>
        <div><span class="about-audience-icon">02</span><h3>Students practising fundamentals</h3><p>Use short exercises and the structured quiz to revise one concept at a time, then check your progress across languages and topics.</p></div>
        <div><span class="about-audience-icon">03</span><h3>Self-directed learners</h3><p>Work without a class schedule. Hints unlock gradually, explanations are available after an attempt, and every saved result is yours.</p></div>
        <div><span class="about-audience-icon">04</span><h3>Teachers and workshop hosts</h3><p>Run the app locally or on a shared host, create accounts through the admin area, and use the same verified question bank with a group.</p></div>
      </div>
    </section>

    <section class="panel mt-2" aria-labelledby="about-features-title">
      <h2 id="about-features-title">What the app actually does</h2>
      <ul class="about-list">
        <li><strong>Real execution.</strong> Java is compiled with javac and run on the JVM; Python runs on CPython; C and C++ are compiled with gcc and g++ (C++14). Compilation, runtime, memory and output limits apply.</li>
        <li><strong>Behavioural grading.</strong> Practice submissions run against public and hidden tests. Different variable names, a Scanner or a BufferedReader, or a different loop shape all pass when the output matches.</li>
        <li><strong>Four language tracks.</strong> Java, Python, C and C++ each have their own topics, levels and question bank. Level 1 is deliberately beginner-friendly; the app does not use advanced competitive-programming problems.</li>
        <li><strong>A real editor.</strong> The practice IDE uses Monaco, supports multi-file projects, compiler diagnostics, live input while a program runs, and run/submit against the current editor contents.</li>
        <li><strong>Progressive help.</strong> Hints unlock one at a time. Explanations and reference solutions are available after an attempt, and viewing a solution is recorded honestly.</li>
        <li><strong>Structured quiz.</strong> Separate language banks, three levels and ten question types in practice or test mode. Every attempt is scored on the server and saved to the account.</li>
        <li><strong>Programming Game Arena.</strong> Solo or local pass-and-play games in four independent categories plus a mixed mode, with server-side scoring, per-account question rotation, real statistics and achievements.</li>
        <li><strong>Daily Challenge.</strong> One shared five-question set per Indian calendar date, stored on the server so every account sees the same questions and a refresh cannot reshuffle them. The mix balances MCQ, logic, debugging, output prediction and one program; answers are graded on the server, repeats are blocked, and the daily leaderboard and history are saved.</li>
        <li><strong>Progress and comparison.</strong> Saved practice progress, quiz performance, bookmarks and a side-by-side language comparison help you see what you have actually completed.</li>
        <li><strong>Optional Logic Coach.</strong> Offline guidance works without a key. When the operator configures an AI provider, the coach can use real execution output as context. It never decides the grade.</li>
        <li><strong>Optional mobile client.</strong> A separate Expo/React Native client shares this API. The current APK is a development build, not a Play Store release.</li>
      </ul>
    </section>

    <section class="panel mt-2 about-game-panel" aria-labelledby="about-game-title">
      <div class="about-game-head">
        <div>
          <span class="eyebrow">Programming Game Arena</span>
          <h2 id="about-game-title" class="mt-2">Five rounds. Four categories. One shared device or one player.</h2>
          <p class="panel-sub">The Arena is built from the same verified content as the trainer, with a separate rotation history so games do not immediately repeat questions.</p>
        </div>
        <a class="btn btn-primary" href="${state.user ? '/arena' : '/register'}" data-link>${state.user ? 'Open Game Arena' : 'Create an account to play'}</a>
      </div>

      <div class="about-game-modes">
        <div class="about-mode-card">
          <span class="about-mode-tag">Solo</span>
          <h3>Play on your account</h3>
          <p>One player, five rounds, saved to your profile. Your score, accuracy, category performance and achievements update only when the game is finished.</p>
        </div>
        <div class="about-mode-card">
          <span class="about-mode-tag">Local</span>
          <h3>2–4 players, one device</h3>
          <p>Pass-and-play on the same screen. Each player has a name, an individual score and a visible turn. This is not online multiplayer and does not claim to be.</p>
        </div>
        <div class="about-mode-card">
          <span class="about-mode-tag">Daily</span>
          <h3>One shared set per day</h3>
          <p>Five questions chosen once for the Indian calendar date and stored on the server. Every player gets the same set, progress resumes after a refresh, and the daily leaderboard breaks ties on correct answers, completion, total time and completion time.</p>
        </div>
        <div class="about-mode-card">
          <span class="about-mode-tag">Online rooms</span>
          <h3>A separate shared-timer Arena</h3>
          <p>The original room-code Arena still exists for online rooms. It is a different experience from local pass-and-play and is reached through <a href="/arena?online=1" data-link>Online room Arena</a>.</p>
        </div>
      </div>

      <div class="about-game-grid">
        <div>
          <h3>Categories</h3>
          <p>A category game uses only that category. Mixed mode uses one question from each category and then one extra, for five rounds.</p>
          <div class="about-cat-list">
            <span><strong>Mixed Game</strong> all four categories</span>
            <span><strong>MCQ Game</strong> concept checks and choose-the-approach questions</span>
            <span><strong>Program Solving</strong> write code and pass server-side tests</span>
            <span><strong>Debugging</strong> find a bug, spot a mistake or handle an edge case</span>
            <span><strong>Logic Building</strong> predict output, dry-run, complete code and arrange steps</span>
          </div>
        </div>
        <div>
          <h3>Rules and scoring</h3>
          <ul class="about-list about-list-tight">
            <li>Five questions per game where the filtered pool allows; 20 points per question.</li>
            <li>Choice answers are checked on the server. Code answers run against tests; partial credit is based on how many tests pass.</li>
            <li>Every player answers the same question in a local round before the next round begins.</li>
            <li>No negative marking. Abandoned games are excluded from finished-game statistics.</li>
            <li>Question rotation is tracked separately by account, category, language and level. Unseen questions come first; the previous game's questions are avoided; least-recently-played questions return only when a filtered pool is exhausted.</li>
            <li>Achievements and best scores come from saved, finished games only. The app does not generate placeholder statistics.</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="panel mt-2" aria-labelledby="about-start-title">
      <h2 id="about-start-title">How to use the app</h2>
      <ol class="guide-steps">
        <li><strong>Create an account or sign in.</strong> Progress, drafts, quiz attempts, game sessions and question history are tied to your account, not to this browser.</li>
        <li><strong>Pick a language track.</strong> Java is the main track; Python is the gentlest syntax; C and C++ go closer to the machine. Start at Level 1 unless the topic is already familiar.</li>
        <li><strong>Read the problem, formats and examples.</strong> Note the exact input and output. Most beginner failures are formatting or an unhandled edge case, not an inability to program.</li>
        <li><strong>Write code and run it.</strong> Use Ctrl + Enter to run with your own input. Use Ctrl + Shift + Enter to submit against every test.</li>
        <li><strong>Read the evidence when it fails.</strong> A compiler diagnostic points at a line; a failing test shows what the program printed. Fix one thing at a time.</li>
        <li><strong>Use a hint only when stuck.</strong> Then try an explanation, revisit the topic, or move to the quiz for a quicker concept check.</li>
        <li><strong>Play the Arena.</strong> Choose Solo or 2–4 local players, a category, language and level. Use Play Again after a result to start a fresh rotation; the game will not silently reuse the same session.</li>
        <li><strong>Try the Daily Challenge.</strong> Open the Arena and play the five-question set for today. Answers are checked on the server, a completed attempt cannot be replayed for more points, and the result appears in Daily history.</li>
        <li><strong>Check Progress.</strong> Practice completion, quiz accuracy and Arena statistics are reported separately so you can see which kind of practice is actually improving.</li>
      </ol>
    </section>

    <section class="panel mt-2" aria-labelledby="about-languages-title">
      <h2 id="about-languages-title">Languages in this build</h2>
      <div class="about-lang-grid">
        ${cards.map((lang) => `<div class="about-lang-card">
          <span class="lang-mark ${LANG_CLASS[lang.id] || 'lang-c'}">${langLogoHtml(lang.id)}</span>
          <div>
            <h3>${esc(lang.name)}</h3>
            <p>${esc(ABOUT_LANGUAGE_NOTES[lang.id] || '')}</p>
            ${lang.questions != null ? `<span class="tiny muted">${number(lang.topics)} topics · ${number(lang.questions)} exercises</span>` : ''}
          </div>
        </div>`).join('')}
      </div>
      <p class="tiny muted mt-2">Java, Python, C and C++ execute on the server that hosts this instance. If the host blocks a freshly compiled C/C++ executable, the server may fall back to a bounded public runner; only in that fallback do the source and test input leave this host. The operator can disable the fallback with <code>C_REMOTE_FALLBACK=0</code>.</p>
    </section>

    <section class="panel mt-2" aria-labelledby="about-philosophy-title">
      <h2 id="about-philosophy-title">Learning philosophy</h2>
      <div class="about-philosophy">
        <div><h3>Behaviour beats text</h3><p>Your program is judged by what it prints, not by how closely it resembles a reference answer. Different names, input styles or loop shapes all pass when the behaviour matches.</p></div>
        <div><h3>The compiler is the authority</h3><p>Correctness comes from deterministic compilation and execution. Hints, the Logic Coach and the learning tools can explain a result, but they never turn a failing program into a passing one.</p></div>
        <div><h3>Struggle first, hints second, solutions last</h3><p>Productive struggle is where the learning happens. Hints are progressive so you can get unstuck without skipping the idea. Revealing a solution is recorded honestly in your progress.</p></div>
        <div><h3>Small sessions, one concept at a time</h3><p>Each topic isolates one idea and each level adds a little difficulty. Short, regular practice is easier to sustain than a single long cram session.</p></div>
        <div><h3>Games should teach, not fake progress</h3><p>The Arena uses verified questions and server-side scoring. It does not invent opponents, fake online activity or count an abandoned game as a win.</p></div>
        <div><h3>Local-first by default</h3><p>Accounts, progress and history live in this instance's SQLite database. The app does not require a third-party account or a cloud service to run.</p></div>
      </div>
    </section>

    <section class="panel mt-2" aria-labelledby="about-shortcuts-title">
      <h2 id="about-shortcuts-title">Keyboard shortcuts</h2>
      <p class="panel-sub">Available while a question editor is open. On macOS, use Cmd instead of Ctrl. In the Arena editor, Ctrl + Enter runs public samples and Ctrl + Shift + Enter submits for scoring.</p>
      <div class="table-wrap mt-2">
        <table class="table shortcut-table">
          <thead><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
          <tbody>${SHORTCUTS.map(([keys, action]) => `<tr><td><kbd>${esc(keys)}</kbd></td><td>${esc(action)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </section>

    <div class="about-grid mt-2">
      <section class="panel" aria-labelledby="about-version-title">
        <h2 id="about-version-title">Accurate details and limits</h2>
        <dl class="about-facts">
          <div><dt>Version</dt><dd>${version ? `v${esc(version)}` : 'Not reported by this server'}</dd></div>
          <div><dt>Storage</dt><dd>Accounts, sessions, drafts, quiz attempts, game sessions, answers and question history are stored in SQLite on the server that hosts this instance.</dd></div>
          <div><dt>Execution</dt><dd>Programs run as local server processes with time, memory and output limits. This is a teaching executor, not a hardened multi-tenant sandbox; run it on a host you trust and do not expose it to untrusted code at scale without additional isolation.</dd></div>
          <div><dt>Multiplayer</dt><dd>Local Arena games are same-device pass-and-play for 2–4 people. The separate online room Arena uses room codes and a shared timer. There is no matchmaking service.</dd></div>
          <div><dt>Statistics</dt><dd>Best scores, accuracy, category performance, achievements and recent games are calculated from saved, finished games. Abandoned sessions are excluded.</dd></div>
          <div><dt>License</dt><dd>MIT, as declared in the project's package metadata.</dd></div>
          <div><dt>Support</dt><dd>This is a self-hosted build. There is no vendor help desk, sales contact or support email. If you are a learner, ask the teacher or organisation that provided your account. If you operate this instance, use the Admin area to manage content and accounts.</dd></div>
        </dl>
      </section>

      <section class="panel" aria-labelledby="about-ack-title">
        <h2 id="about-ack-title">Acknowledgements</h2>
        <p class="muted small">This build uses the following open-source and public infrastructure. The list is factual rather than exhaustive.</p>
        <ul class="ack-list">
          <li><strong>OpenJDK</strong> — Java compiler and runtime (GPLv2 with Classpath Exception).</li>
          <li><strong>CPython</strong> — Python interpreter (PSF License).</li>
          <li><strong>GCC and MinGW-w64</strong> — C and C++ compilers on this host (GPL).</li>
          <li><strong>Monaco Editor</strong> — the code editor, by Microsoft (MIT).</li>
          <li><strong>Node.js</strong> — server runtime (MIT).</li>
          <li><strong>Express</strong> — HTTP server framework (MIT).</li>
          <li><strong>SQLite</strong> — embedded database (public domain).</li>
          <li><strong>Game audio</strong> — original synthesized WAV sounds created for this project by <code>scripts/generate-audio.js</code> and dedicated to the public domain under CC0 1.0. No television, film or third-party music is used. See <code>docs/AUDIO-CREDITS.md</code>.</li>
          <li><strong>Expo and React Native</strong> — the optional mobile client (MIT).</li>
          <li><strong>Paiza public runner API</strong> — optional remote C/C++ fallback, used only when local execution is blocked.</li>
        </ul>
      </section>
    </div>
  </div>`;
}

/* ---------------- auth ---------------- */
async function authView(mode, token) {
  if (state.user) { navigate('/dashboard', true); return; }
  title(mode === 'login' ? 'Sign in' : 'Create account');
  const next = new URLSearchParams(location.search).get('next') || '/dashboard';
  const isLogin = mode === 'login';
  app.innerHTML = `<div class="view auth-wrap">
    <div class="auth-card">
      <a class="brand" href="/" data-link><span class="brand-mark"><img class="brand-logo" src="/assets/plt-mark.svg" alt="" width="38" height="38" decoding="async"></span><span>Programming Logic Trainer</span></a>
      <h1>${isLogin ? 'Welcome back' : 'Create your account'}</h1>
      <p class="sub">${isLogin ? 'Sign in to continue your progress.' : 'Free, local-first practice. No credit card, no noise.'}</p>
      <div id="auth-error" class="error-box hidden"></div>
      <form id="auth-form" novalidate>
        ${isLogin ? `
          <div class="field"><label for="username">Username or email</label><input class="input" id="username" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" required></div>
          <div class="field"><label for="password">Password</label>${passwordInput('password', 'current-password')}</div>
        ` : `
          <div class="field"><label for="username">Username</label><input class="input" id="username" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" minlength="3" maxlength="24" required placeholder="3–24 letters, digits, . _ -"></div>
          <div class="field"><label for="email">Email</label><input class="input" id="email" name="email" type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" required></div>
          <div class="field"><label for="password">Password</label>${passwordInput('password', 'new-password', 'minlength="8" placeholder="At least 8 characters"')}</div>
        `}
        <button class="btn btn-primary btn-block" id="auth-submit" type="submit">${isLogin ? 'Sign in' : 'Create account'}</button>
      </form>
      <div class="auth-switch">${isLogin
        ? `New here? <a href="/register" data-link>Create an account</a>`
        : `Already have an account? <a href="/login" data-link>Sign in</a>`}</div>
      <div class="auth-note">Java and Python run on this machine. C/C++ may use a bounded remote compiler fallback when local execution is blocked; in that case code and test inputs leave this server.</div>
    </div>
  </div>`;
  if (token !== state.routeToken) return;
  const form = document.getElementById('auth-form');
  const errorBox = document.getElementById('auth-error');
  wirePasswordToggles(form);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.classList.add('hidden');
    const submit = document.getElementById('auth-submit');
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    const payload = isLogin ? { usernameOrEmail: username, password } : { username, email: document.getElementById('email').value.trim(), password };
    if (!username || !password || (!isLogin && !payload.email)) {
      errorBox.textContent = 'Please fill in every field.';
      errorBox.classList.remove('hidden');
      return;
    }
    submit.disabled = true;
    submit.innerHTML = '<span class="spinner"></span> Working…';
    try {
      const data = await api(isLogin ? '/auth/login' : '/auth/register', { method: 'POST', body: payload });
      state.user = data.user;
      await refreshBookmarks();
      if (window.PLT_Audio) window.PLT_Audio.syncFromServer();
      state.stats = await api('/stats').catch(() => state.stats);
      renderTopbar();
      toast(isLogin ? 'Signed in.' : 'Account created.');
      navigate(next.startsWith('/') ? next : '/dashboard', true);
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('hidden');
      submit.disabled = false;
      submit.textContent = isLogin ? 'Sign in' : 'Create account';
    }
  });
}

/* ---------------- dashboard ---------------- */
async function dashboardView(token) {
  if (!requireAuth()) return;
  title('Dashboard');
  let profile, progress, bookmarkRows, stats, quizStats;
  try {
    [profile, progress, bookmarkRows, stats, quizStats] = await Promise.all([
      api('/profile'), api('/progress/mine'), api('/bookmarks'), api('/stats'),
      api('/quiz/stats').catch(() => null),
    ]);
  } catch (err) {
    if (err.status === 401) { state.user = null; renderTopbar(); navigate('/login', true); return; }
    throw err;
  }
  if (token !== state.routeToken) return;
  state.stats = stats;
  state.bookmarkRows = bookmarkRows;
  state.bookmarks = new Set(bookmarkRows.map((row) => row.id));
  const completed = profile.completed || 0;
  const attempted = profile.attempted || 0;
  const total = profile.totalQuestions || stats.totals.questions || 0;
  const completion = pct(completed, total);
  const byLang = new Map((profile.byLanguage || []).map((row) => [row.language, row]));
  const continueRows = (progress || []).filter((row) => row.status !== 'completed').slice(0, 4);
  const recent = (profile.recent || []).slice(0, 5);
  const recommendations = buildRecommendations({ stats, byLang, continueRows, quizStats, completed, total });
  app.innerHTML = `<div class="view">
    <div class="page-head">
      <div><div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Dashboard</span></div>
        <h1>${greeting()}, ${esc(state.user.username)}.</h1>
        <p>${completed === total && total > 0 ? 'Every question is complete. Impressive.' : 'Small, consistent sessions beat cramming. Pick up where you left off.'}</p></div>
      <a class="btn btn-primary" href="/#languages" data-link>Browse languages</a>
    </div>

    <div class="dash-grid">
      <div class="panel">
        <div class="between"><div><h2>Your progress</h2><p class="panel-sub">Across all four language tracks</p></div><span class="badge badge-blue">${completion}% complete</span></div>
        <div class="ring-wrap mt-2">
          <div class="ring" style="--pct:${completion}"><strong>${completed}</strong><span>of ${total}</span></div>
          <div class="stat-grid" style="flex:1">
            <div class="stat-card"><strong>${completed}</strong><span>Completed</span></div>
            <div class="stat-card"><strong>${attempted}</strong><span>Attempted</span></div>
            <div class="stat-card"><strong>${bookmarkRows.length}</strong><span>Bookmarks</span></div>
            <div class="stat-card"><strong>${total - completed}</strong><span>Remaining</span></div>
          </div>
        </div>
        <div class="mt-3 lang-progress">
          ${(stats.languages || []).map((lang) => {
            const row = byLang.get(lang.id) || { completed: 0, attempted: 0 };
            const lc = Number(row.completed || 0);
            const lp = pct(lc, lang.questions || 0);
            return `<div class="lang-progress-row">
              <span class="lang-mark ${LANG_CLASS[lang.id] || 'lang-c'}">${langLogoHtml(lang.id)}</span>
              <div><div class="name">${esc(lang.name)}</div><div class="meta">${lc} of ${lang.questions} completed</div><div class="progress-track mt-1"><div class="progress-fill" style="width:${lp}%"></div></div></div>
              <span class="tiny muted">${lp}%</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="panel">
        <div class="between"><div><h2>Continue learning</h2><p class="panel-sub">Questions you have started but not finished</p></div></div>
        <div class="list mt-2">
          ${continueRows.length ? continueRows.map((row) => {
            const s = statusMeta(row.status);
            return `<a class="list-item" href="/q/${encodeURIComponent(row.questionId)}" data-link>
              <span class="status-icon ${s.cls}">${s.icon}</span>
              <span class="grow"><span class="title">${esc(row.title)}</span><span class="sub">Level ${row.qLevel} · ${s.label}</span></span>
              <span class="arrow">→</span>
            </a>`;
          }).join('') : `<div class="empty">Nothing in progress. Open a topic and start with Level 1.</div>`}
        </div>
        <div class="between mt-3"><h3>Bookmarks</h3><a class="tiny" href="/dashboard" data-link>Refresh</a></div>
        <div class="list mt-1">
          ${bookmarkRows.slice(0, 4).map((row) => `<a class="list-item" href="/q/${encodeURIComponent(row.id)}" data-link>
            <span class="status-icon status-attempted">☆</span>
            <span class="grow"><span class="title">${esc(row.title)}</span><span class="sub">${esc(row.languageId)} · ${esc(row.topicName)}</span></span>
            <span class="arrow">→</span>
          </a>`).join('') || `<div class="empty">Bookmark a question to pin it here.</div>`}
        </div>
      </div>
    </div>

    <div class="panel mt-2">
      <div class="between"><div><h2>Recommended next steps</h2><p class="panel-sub">A short, personal path based on your saved progress</p></div><span class="badge badge-blue">personalised</span></div>
      <div class="recommend-grid mt-2">
        ${recommendations.map((item) => `<a class="recommend-card" href="${item.href}" data-link>
          <span class="recommend-icon">${item.icon}</span>
          <span class="grow"><strong>${esc(item.title)}</strong><span>${esc(item.body)}</span></span>
          <span class="arrow">→</span>
        </a>`).join('')}
      </div>
    </div>

    <div class="dash-grid mt-2">
      <div class="panel">
        <div class="between"><div><h2>Quiz performance</h2><p class="panel-sub">Server-scored practice, saved to your account</p></div><a class="tiny" href="/progress" data-link>Progress dashboard →</a></div>
        ${quizStats?.attempts ? `<div class="stat-grid mt-2">
          <div class="stat-card"><strong>${quizStats.accuracy}%</strong><span>Accuracy</span></div>
          <div class="stat-card"><strong>${quizStats.uniqueQuestionsCorrect || 0}</strong><span>Questions correct</span></div>
          <div class="stat-card"><strong>${quizStats.attempts}</strong><span>Attempts</span></div>
          <div class="stat-card"><strong>${quizStats.best ? `${quizStats.best.score}/${quizStats.best.total}` : '—'}</strong><span>Best</span></div>
        </div>
        <div class="mt-2">${(quizStats.byLanguage || []).map((item) => `<div class="quiz-mode-stat"><span>${esc(item.name || LANG_NAMES[item.language] || item.language)}</span><div class="progress-track"><div class="progress-fill" style="width:${item.accuracy}%"></div></div><span class="tiny muted">${item.accuracy}%</span></div>`).join('')}</div>
        ${quizStats.recommended ? `<div class="quiz-note mt-3"><strong>Recommended next:</strong> <span class="inline-lang-mark">${langLogoHtml(quizStats.recommended.language)}</span>${esc(quizStats.recommended.languageName)} · ${esc(quizStats.recommended.levelLabel)}${quizStats.recommended.topicLabel ? ` · ${esc(quizStats.recommended.topicLabel)}` : ''}</div>` : ''}`
        : `<div class="empty mt-2">No quiz attempts yet. Start with ten questions in Practice mode — explanations appear after each answer.</div><div class="row mt-2"><a class="btn btn-primary btn-sm" href="/quiz?language=java&level=1&mode=practice" data-link>Start a quiz</a><a class="btn btn-ghost btn-sm" href="/progress" data-link>See progress</a></div>`}
      </div>
      <div class="panel">
        <div class="between"><div><h2>Learning toolkit</h2><p class="panel-sub">Four ways to turn practice into understanding</p></div></div>
        <div class="list mt-2">
          <a class="list-item" href="/compare" data-link><span class="status-icon status-completed">⇄</span><span class="grow"><span class="title">Multi-language comparison</span><span class="sub">The same concept in Java, Python, C and C++</span></span><span class="arrow">→</span></a>
          <a class="list-item" href="/quiz?type=predict_output&mode=practice" data-link><span class="status-icon status-attempted">▶</span><span class="grow"><span class="title">Predict the Output</span><span class="sub">Read code, commit to an answer, then check</span></span><span class="arrow">→</span></a>
          <a class="list-item" href="/quiz?type=find_bug&mode=practice" data-link><span class="status-icon status-revealed_solution">⚠</span><span class="grow"><span class="title">Find the Bug</span><span class="sub">Spot syntax and runtime mistakes</span></span><span class="arrow">→</span></a>
          <a class="list-item" href="/progress" data-link><span class="status-icon status-completed">◎</span><span class="grow"><span class="title">Progress dashboard</span><span class="sub">Accuracy, weak topics and the next recommended quiz</span></span><span class="arrow">→</span></a>
        </div>
      </div>
    </div>

    <div class="panel mt-2">
      <div class="between"><div><h2>Recent attempts</h2><p class="panel-sub">Latest submissions, newest first</p></div></div>
      ${recent.length ? `<div class="table-wrap mt-2"><table class="table"><thead><tr><th>Question</th><th>Result</th><th>Score</th><th>When</th></tr></thead><tbody>
        ${recent.map((row) => `<tr>
          <td><a href="/q/${encodeURIComponent(row.questionId)}" data-link>${esc(row.title)}</a></td>
          <td><span class="badge ${submissionStatusMeta(row.status).cls}">${esc(submissionStatusMeta(row.status).label)}</span></td>
          <td class="num">${row.passed ?? 0}/${row.total ?? 0}</td>
          <td class="muted">${timeAgo(row.createdAt)}</td>
        </tr>`).join('')}
      </tbody></table></div>` : `<div class="empty mt-2">No submissions yet. Your first run will appear here.</div>`}
    </div>
  </div>`;
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function buildRecommendations({ stats, byLang, continueRows, quizStats, completed, total }) {
  const items = [];
  if (continueRows.length) {
    const row = continueRows[0];
    items.push({
      icon: '▶',
      title: `Finish “${row.title}”`,
      body: `Level ${row.qLevel} · ${statusMeta(row.status).label}. Pick up the file you already started.`,
      href: `/q/${encodeURIComponent(row.questionId)}`,
    });
  }
  const languages = (stats.languages || []).slice().sort((a, b) => {
    const pa = pct(byLang.get(a.id)?.completed || 0, a.questions || 0);
    const pb = pct(byLang.get(b.id)?.completed || 0, b.questions || 0);
    return pa - pb;
  });
  const weakest = languages.find((lang) => pct(byLang.get(lang.id)?.completed || 0, lang.questions || 0) < 100);
  if (weakest) {
    const done = Number(byLang.get(weakest.id)?.completed || 0);
    items.push({
      icon: langLogoHtml(weakest.id),
      title: `Build ${weakest.name} fundamentals`,
      body: `${done} of ${weakest.questions} exercises complete. Level 1 topics are the fastest way to a streak.`,
      href: `/l/${weakest.id}`,
    });
  }
  if (!quizStats?.attempts) {
    items.push({ icon: '?', title: 'Warm up with a short quiz', body: 'Ten questions in Practice mode, with an explanation after each answer.', href: '/quiz?language=java&level=1&mode=practice' });
  } else if (quizStats.recommended) {
    const recommended = quizStats.recommended;
    const query = new URLSearchParams({ language: recommended.language, level: String(recommended.level), mode: 'practice' });
    if (recommended.topic) query.set('topic', recommended.topic);
    items.push({
      icon: langLogoHtml(recommended.language),
      title: `Next quiz: ${recommended.languageName} · ${recommended.levelLabel}`,
      body: recommended.reason,
      href: `/quiz?${query.toString()}`,
    });
  } else {
    items.push({ icon: '▶', title: 'Keep your quiz streak going', body: `Quiz accuracy is ${quizStats.accuracy}%. A mixed practice round is a good next step.`, href: '/quiz' });
  }
  if (completed >= total && total > 0) {
    items.unshift({ icon: '★', title: 'Everything is complete — teach it back', body: 'Open Explain My Code on a solved question and describe each line in your own words.', href: '/dashboard' });
  }
  items.push({ icon: '⇄', title: 'Compare the same idea in four languages', body: 'Syntax changes; logic transfers. Use the comparison page before switching tracks.', href: '/compare' });
  return items.slice(0, 4);
}

/* ---------------- language ---------------- */
async function languageView(langId, token) {
  title(LANG_NAMES[langId] || 'Language');
  const data = await api(`/languages/${encodeURIComponent(langId)}`);
  let progress = [];
  if (state.user) progress = await api('/progress/mine').catch(() => []);
  if (token !== state.routeToken) return;
  const { language, topics } = data;
  const totalQuestions = topics.reduce((sum, topic) => sum + Number(topic.questionCount || 0), 0);
  const verified = topics.reduce((sum, topic) => sum + Number(topic.verifiedCount || 0), 0);
  const completedFor = (topic) => (progress || []).filter((row) => row.status === 'completed' && row.questionId.startsWith(`${topic.id}-`)).length;
  const completedAll = topics.reduce((sum, topic) => sum + completedFor(topic), 0);
  app.innerHTML = `<div class="view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>${esc(language.name)}</span></div>
    <div class="page-head mt-2">
      <div class="row" style="align-items:flex-start">
        <span class="lang-mark ${LANG_CLASS[language.id] || 'lang-c'}" style="width:58px;height:58px;font-size:19px">${langLogoHtml(language.id)}</span>
        <div><h1>${esc(language.name)}</h1><p style="max-width:680px">${esc(language.description || '')}</p></div>
      </div>
      <div class="row"><span class="badge badge-neutral">${topics.length} topics</span><span class="badge badge-blue">${totalQuestions} exercises</span><span class="badge badge-green">${verified} verified</span></div>
    </div>
    ${state.user ? `<div class="panel" style="padding:14px 18px"><div class="between"><span class="small muted">Your ${esc(language.name)} progress</span><strong class="small">${completedAll} / ${totalQuestions}</strong></div><div class="progress-track mt-1"><div class="progress-fill" style="width:${pct(completedAll, totalQuestions)}%"></div></div></div>` : ''}
    <div class="topic-grid mt-3">
      ${topics.map((topic, index) => {
        const done = completedFor(topic);
        return `<a class="topic-card" href="/t/${encodeURIComponent(topic.id)}" data-link>
          <div class="between"><span class="tiny mono muted">${String(index + 1).padStart(2, '0')}</span><span class="badge badge-neutral">${topic.questionCount} q</span></div>
          <h3>${esc(topic.name)}</h3>
          <p>${esc(topic.description || '')}</p>
          <div class="topic-meta"><span>${done} completed</span><span>${pct(done, topic.questionCount)}%</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct(done, topic.questionCount)}%"></div></div>
        </a>`;
      }).join('')}
    </div>
    ${!state.user ? `<div class="cta"><div><h2>Track your progress</h2><p>Create a free account to save attempts, drafts and bookmarks.</p></div><a class="btn btn-primary" href="/register" data-link>Create account</a></div>` : ''}
  </div>`;
}

/* ---------------- topic ---------------- */
async function topicView(topicId, token) {
  title('Topic');
  const data = await api(`/topics/${encodeURIComponent(topicId)}`);
  if (token !== state.routeToken) return;
  title(data.topic.name);
  let progress = [];
  if (state.user) progress = await api('/progress/mine').catch(() => []);
  const progressMap = new Map((progress || []).map((row) => [row.questionId, row]));
  const questions = data.questions || [];
  const completed = questions.filter((q) => progressMap.get(q.id)?.status === 'completed').length;
  let filter = 'all';
  const counts = { all: questions.length, 1: 0, 2: 0, 3: 0 };
  questions.forEach((q) => { counts[q.level] = (counts[q.level] || 0) + 1; });
  const nextQuestion = questions.find((q) => progressMap.get(q.id)?.status !== 'completed') || questions[0];

  app.innerHTML = `<div class="view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><a href="/l/${esc(data.language.id)}" data-link>${esc(data.language.name)}</a><span>/</span><span>${esc(data.topic.name)}</span></div>
    <div class="page-head mt-2">
      <div><h1>${esc(data.topic.name)}</h1><p style="max-width:760px">${esc(data.topic.description || '')}</p></div>
      ${nextQuestion ? `<a class="btn btn-primary" href="/q/${encodeURIComponent(nextQuestion.id)}" data-link>${completed ? 'Continue topic' : 'Start topic'} →</a>` : ''}
    </div>
    <div class="panel" style="padding:15px 18px">
      <div class="between"><span class="small muted">${completed} of ${questions.length} completed</span><strong class="small">${pct(completed, questions.length)}%</strong></div>
      <div class="progress-track mt-1"><div class="progress-fill" style="width:${pct(completed, questions.length)}%"></div></div>
    </div>
    <div class="level-tabs" id="level-tabs">
      <button class="level-tab active" data-level="all">All <span class="muted">(${counts.all})</span></button>
      <button class="level-tab" data-level="1">Level 1 <span class="muted">(${counts[1] || 0})</span></button>
      <button class="level-tab" data-level="2">Level 2 <span class="muted">(${counts[2] || 0})</span></button>
      <button class="level-tab" data-level="3">Level 3 <span class="muted">(${counts[3] || 0})</span></button>
    </div>
    <div class="q-list" id="q-list"></div>
  </div>`;

  const list = document.getElementById('q-list');
  function renderList() {
    const rows = questions.filter((q) => filter === 'all' || String(q.level) === String(filter));
    if (!rows.length) { list.innerHTML = `<div class="empty">No questions at this level yet.</div>`; return; }
    list.innerHTML = rows.map((q) => {
      const p = progressMap.get(q.id);
      const s = statusMeta(p?.status);
      return `<a class="q-row" href="/q/${encodeURIComponent(q.id)}" data-link>
        <span class="num">${String(q.seq).padStart(2, '0')}</span>
        ${levelBadge(q.level)}
        <span class="title">${esc(q.title)}</span>
        <span class="tags"><span class="status-icon ${s.cls}" title="${s.label}">${s.icon}</span></span>
        <span class="arrow muted">→</span>
      </a>`;
    }).join('');
  }
  renderList();
  document.getElementById('level-tabs').addEventListener('click', (event) => {
    const btn = event.target.closest('[data-level]');
    if (!btn) return;
    filter = btn.getAttribute('data-level');
    document.querySelectorAll('.level-tab').forEach((el) => el.classList.toggle('active', el === btn));
    renderList();
  });
}

/* ---------------- question workspace / IDE ---------------- */
const FILE_RULES = {
  java: { label: 'Java', extensions: ['.java'], defaultName: 'Main.java', monaco: 'java' },
  python: { label: 'Python', extensions: ['.py'], defaultName: 'main.py', monaco: 'python' },
  c: { label: 'C', extensions: ['.c', '.h'], defaultName: 'main.c', monaco: 'cpp' },
  cpp: { label: 'C++', extensions: ['.cpp', '.cc', '.cxx', '.hpp', '.h'], defaultName: 'main.cpp', monaco: 'cpp' },
};
const FILE_ICON = { java: 'J', python: 'Py', c: 'C', cpp: 'C++', h: 'H', hpp: 'H' };

function fileRules(languageId) {
  return FILE_RULES[languageId] || FILE_RULES.java;
}
function fileNameOf(pathValue) {
  return String(pathValue || '').split('/').pop();
}
function fileDirOf(pathValue) {
  const parts = String(pathValue || '').split('/');
  parts.pop();
  return parts.join('/');
}
function fileExtension(pathValue) {
  const name = fileNameOf(pathValue);
  const idx = name.lastIndexOf('.');
  return idx > 0 ? name.slice(idx).toLowerCase() : '';
}
function activeFile() {
  return state.workspaceFiles.find((f) => f.id === state.activeFileId) || null;
}
function activeModel() {
  return state.fileModels.get(state.activeFileId) || null;
}

function validateClientFileName(languageId, raw) {
  const rules = fileRules(languageId);
  let value = String(raw || '').trim();
  if (!value) return { ok: false, error: `Enter a file name, for example ${rules.defaultName}.` };
  if (value.includes('\\')) return { ok: false, error: 'Use forward slashes (/) for folders, not backslashes.' };
  if (value.startsWith('/') || /^[A-Za-z]:/.test(value)) return { ok: false, error: 'Use a project-relative path, not an absolute path.' };
  if (value.includes('..')) return { ok: false, error: 'File paths cannot contain "..".' };
  if (/[<>:"|?*]/.test(value)) return { ok: false, error: 'File names cannot contain < > : " | ? * characters.' };
  if (value.length > 160) return { ok: false, error: 'File paths can be at most 160 characters.' };
  const segments = value.split('/');
  if (segments.some((s) => !s || s === '.')) return { ok: false, error: 'File paths cannot contain empty folder names.' };
  for (const segment of segments) {
    if (segment.length > 64) return { ok: false, error: 'Each folder/file name must be at most 64 characters.' };
    if (/[. ]$/.test(segment)) return { ok: false, error: 'Folder and file names cannot end with a dot or space.' };
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i.test(segment)) return { ok: false, error: `"${segment}" is a reserved Windows file name.` };
  }
  const ext = fileExtension(value);
  if (!rules.extensions.includes(ext)) {
    return { ok: false, error: `${rules.label} files must end with ${rules.extensions.join(' or ')}. You entered "${fileNameOf(value)}".` };
  }
  if (languageId === 'java') {
    const base = fileNameOf(value).replace(/\.java$/i, '');
    if (!/^[A-Za-z_$][\w$]*$/.test(base)) {
      return { ok: false, error: 'A Java file name must be a valid Java class name (letters, digits, _ or $, and it cannot start with a digit).' };
    }
  }
  return { ok: true, path: segments.join('/'), ext };
}

function javaPublicTypeClient(code) {
  const clean = String(code || '')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
  const match = clean.match(/\bpublic\s+(?:final\s+|abstract\s+|sealed\s+|non-sealed\s+)?(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/);
  return match ? match[1] : null;
}

function starterForNewFile(languageId, pathValue) {
  const name = fileNameOf(pathValue);
  if (languageId === 'java') {
    const cls = name.replace(/\.java$/i, '');
    return `public class ${cls} {\n    // Add fields and methods for ${cls} here.\n}\n`;
  }
  if (languageId === 'python') return `# ${name}\n\n`;
  if (languageId === 'c') return `#include <stdio.h>\n\n/* ${name}: add helper functions here. */\n`;
  return `#include <iostream>\n\n// ${name}: add helper functions here.\n`;
}

/** Rename a starter's public type so it matches the file the learner is resetting. */
function adaptJavaPublicType(code, pathValue) {
  const base = fileNameOf(pathValue).replace(/\.java$/i, '');
  const type = javaPublicTypeClient(code);
  if (!type || !base) return code;
  return String(code).replace(
    new RegExp(`(public\\s+(?:final\\s+|abstract\\s+|sealed\\s+|non-sealed\\s+)?(?:class|interface|enum|record)\\s+)${type}\\b`),
    `$1${base}`,
  );
}

/** Starter content for the active file, never creating a class/file mismatch. */
function starterForFile(q, file) {
  const languageId = state.workspace?.languageId || 'java';
  if (file.id !== state.workspace?.entryFileId) return starterForNewFile(languageId, file.path);
  const starter = q.starterCode || starterForNewFile(languageId, file.path);
  return languageId === 'java' ? adaptJavaPublicType(starter, file.path) : starter;
}

function fileDialog({ title: heading, hint, initial = '', confirmLabel = 'Create', error = '' }) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    dialog.className = 'modal';
    dialog.innerHTML = `<form class="modal-card" method="dialog" novalidate>
      <div class="modal-head"><h3>${esc(heading)}</h3><button class="icon-btn" type="button" data-modal-cancel aria-label="Close">×</button></div>
      <p class="modal-hint">${esc(hint || '')}</p>
      <label class="field-label" for="file-dialog-input">File name</label>
      <input class="input mono" id="file-dialog-input" autocomplete="off" spellcheck="false" value="${esc(initial)}" placeholder="${esc(fileRules(state.workspace?.languageId || 'java').defaultName)}">
      <div class="field-error" id="file-dialog-error" role="alert">${esc(error)}</div>
      <div class="modal-actions"><button class="btn btn-ghost" type="button" data-modal-cancel>Cancel</button><button class="btn btn-primary" type="button" data-modal-ok>${esc(confirmLabel)}</button></div>
    </form>`;
    document.body.appendChild(dialog);
    const input = dialog.querySelector('#file-dialog-input');
    const errorBox = dialog.querySelector('#file-dialog-error');
    const finish = (value) => {
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(value);
    };
    dialog.querySelectorAll('[data-modal-cancel]').forEach((btn) => btn.addEventListener('click', () => finish(null)));
    dialog.querySelector('[data-modal-ok]').addEventListener('click', () => {
      const value = input.value.trim();
      if (!value) { errorBox.textContent = 'Enter a file name first.'; input.focus(); return; }
      finish(value);
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); dialog.querySelector('[data-modal-ok]').click(); }
    });
    dialog.addEventListener('cancel', (event) => { event.preventDefault(); finish(null); });
    dialog.showModal();
    input.focus();
    input.select();
  });
}

function renderFileTree() {
  const host = document.getElementById('file-tree');
  if (!host) return;
  const groups = new Map();
  for (const file of state.workspaceFiles) {
    const dir = fileDirOf(file.path);
    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(file);
  }
  let html = '';
  for (const [dir, files] of groups) {
    if (dir) html += `<div class="tree-folder"><span class="tree-chevron">▾</span>${esc(dir)}</div>`;
    for (const file of files) {
      const active = file.id === state.activeFileId;
      const entry = file.id === state.workspace?.entryFileId;
      const ext = fileExtension(file.path).replace('.', '') || 'txt';
      const icon = FILE_ICON[ext] || '•';
      html += `<div class="tree-file ${active ? 'active' : ''}" data-file-id="${esc(file.id)}" role="button" tabindex="0" aria-label="Open ${esc(file.path)}">
        <span class="file-icon icon-${esc(ext)}">${esc(icon)}</span>
        <span class="tree-name">${esc(fileNameOf(file.path))}</span>
        ${entry ? '<span class="entry-badge" title="Entry file used by Run and Submit">▶</span>' : ''}
        <span class="tree-actions">
          <button type="button" class="icon-btn" data-file-action="entry" data-file-id="${esc(file.id)}" title="Use as entry file" aria-label="Use ${esc(file.path)} as entry file">▶</button>
          <button type="button" class="icon-btn" data-file-action="rename" data-file-id="${esc(file.id)}" title="Rename file" aria-label="Rename ${esc(file.path)}">✎</button>
          <button type="button" class="icon-btn danger" data-file-action="delete" data-file-id="${esc(file.id)}" title="Delete file" aria-label="Delete ${esc(file.path)}">×</button>
        </span>
      </div>`;
    }
  }
  host.innerHTML = html || `<div class="empty tiny">No files yet. Create one with +.</div>`;
}

function renderTabs() {
  const host = document.getElementById('tabbar');
  if (!host) return;
  const open = state.openFileIds
    .map((id) => state.workspaceFiles.find((f) => f.id === id))
    .filter(Boolean);
  host.innerHTML = `${open.map((file) => {
    const active = file.id === state.activeFileId;
    const dirty = state.fileDirty.has(file.id);
    return `<div class="editor-tab ${active ? 'active' : ''}" data-tab-id="${esc(file.id)}" role="tab" aria-selected="${active}" tabindex="0" title="${esc(file.path)}">
      <span class="tab-icon">${esc(FILE_ICON[fileExtension(file.path).replace('.', '')] || '•')}</span>
      <span class="tab-name">${esc(fileNameOf(file.path))}</span>
      ${dirty ? '<span class="dirty-dot" aria-label="Unsaved changes"></span>' : ''}
      <button type="button" class="tab-close" data-tab-close="${esc(file.id)}" aria-label="Close ${esc(fileNameOf(file.path))}">×</button>
    </div>`;
  }).join('')}<button type="button" class="tab-new" id="tab-new" title="New file (Ctrl+Alt+N)" aria-label="New file">+</button>`;
}

function updateIdeHeader() {
  const file = activeFile();
  const label = document.getElementById('active-file-label');
  if (label && file) {
    const rules = fileRules(state.workspace?.languageId || 'java');
    label.innerHTML = `<span class="lang-chip">${esc(rules.label)}</span><span class="mono">${esc(file.path)}</span>${file.id === state.workspace?.entryFileId ? '<span class="badge badge-green tiny-badge">entry</span>' : ''}`;
  }
  const breadcrumb = document.getElementById('editor-breadcrumb');
  if (breadcrumb && file) breadcrumb.textContent = file.path;
  const projectName = document.getElementById('project-name');
  if (projectName && state.workspace) projectName.textContent = state.workspace.name || 'Project';
}

function setAutosave(text, cls = '') {
  const el = document.getElementById('autosave');
  if (!el) return;
  el.textContent = text;
  el.className = `autosave ${cls}`.trim();
}

function markFileDirty(fileId) {
  if (!fileId) return;
  state.fileDirty.add(fileId);
  state.dirty = true;
  state.lastEditAt = Date.now();
  setAutosave('Unsaved changes', 'dirty');
  renderTabs();
  scheduleSave();
}

function scheduleSave() {
  if (state.saveTimer) clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(() => {
    state.saveTimer = null;
    saveFile(state.activeFileId, { silent: true });
  }, 900);
}

function getEditorCode() {
  const model = activeModel();
  if (model) return model.getValue();
  const fallback = document.getElementById('fallback-editor');
  return fallback ? fallback.value : '';
}

/** Live contents of every workspace file, for server-side execution. */
function executionSnapshot() {
  return state.workspaceFiles.map((file) => {
    const model = state.fileModels.get(file.id);
    return { path: file.path, content: model ? model.getValue() : String(file.content ?? '') };
  });
}
function setEditorCode(code) {
  const model = activeModel();
  if (model) model.setValue(code || '');
  const fallback = document.getElementById('fallback-editor');
  if (fallback) fallback.value = code || '';
  clearEditorDiagnostics();
  markFileDirty(state.activeFileId);
}
function markDirty() {
  markFileDirty(state.activeFileId);
}

async function saveFile(fileId = state.activeFileId, { silent = true } = {}) {
  const file = state.workspaceFiles.find((f) => f.id === fileId);
  const model = state.fileModels.get(fileId);
  if (!file || !model || !state.workspace) return true;

  // Serialise saves per file. Without this, a slow autosave response can clear
  // the dirty flag after newer keystrokes, and Run/Submit would compile the
  // older database row (this is how a valid Scanner declaration could vanish).
  const previous = state.fileSaveChains.get(fileId) || Promise.resolve();
  const task = previous.catch(() => {}).then(async () => {
    const content = model.getValue();
    if (content === String(file.content ?? '') && !state.fileDirty.has(fileId)) return true;
    try {
      const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/files/${encodeURIComponent(fileId)}`, {
        method: 'PUT', body: { content },
      });
      file.content = content;
      file.updatedAt = res.file?.updatedAt || Date.now();
      if (res.workspace) {
        state.workspace.entryFileId = res.workspace.entryFileId;
        state.workspace.updatedAt = res.workspace.updatedAt;
      }
      state.lastSavedAt = Date.now();
      // Only clear "dirty" when the editor still holds exactly what was saved.
      // If the learner typed while the request was in flight, keep the file
      // dirty and queue another save so no line is silently lost.
      if (model.getValue() === content) {
        state.fileDirty.delete(fileId);
        state.dirty = state.fileDirty.size > 0;
        setAutosave(`Saved ${fmtTime(Date.now())}`, 'saved');
        if (!silent) toast('File saved.');
      } else {
        state.fileDirty.add(fileId);
        state.dirty = true;
        setAutosave('Unsaved changes', 'dirty');
        scheduleSave();
        if (!silent) toast('Saved an earlier version; newer edits are still pending.');
      }
      renderTabs();
      renderFileTree();
      return true;
    } catch (err) {
      setAutosave('Save failed', 'dirty');
      if (!silent) toast(err.message, 'err');
      else toast(`Autosave failed: ${err.message}`, 'err');
      return false;
    }
  });
  const tracked = task.finally(() => {
    if (state.fileSaveChains.get(fileId) === tracked) state.fileSaveChains.delete(fileId);
  });
  state.fileSaveChains.set(fileId, tracked);
  return tracked;
}

async function saveAllDirty({ silent = true } = {}) {
  // Always include the active file: even if its dirty flag was cleared by an
  // older in-flight save, its live model may contain newer content.
  const ids = new Set(state.fileDirty);
  if (state.activeFileId) ids.add(state.activeFileId);
  for (const id of ids) {
    const ok = await saveFile(id, { silent });
    if (!ok) return false;
  }
  return true;
}

function ensureMonaco() {
  return new Promise((resolve, reject) => {
    if (window.monaco && window.monaco.editor) return resolve();
    if (!window.require) return reject(new Error('Monaco loader is not available'));
    try {
      window.require.config({ paths: { vs: '/monaco/vs' } });
      window.require(['vs/editor/editor.main'], () => resolve(), (err) => reject(err || new Error('Monaco failed to load')));
    } catch (err) { reject(err); }
  });
}

// Monaco ships a C++ mode but no separate C mode. C and C++ share the same
// grammar closely enough for beginner exercises; using `cpp` means C code is
// actually highlighted instead of being treated as plain text.
const MONACO_LANGUAGE = { java: 'java', python: 'python', c: 'cpp', cpp: 'cpp' };

function defineIdeTheme(monaco) {
  if (window.__pltThemeDefined) return;
  window.__pltThemeDefined = true;
  monaco.editor.defineTheme('plt-dark', {
    base: 'vs-dark', inherit: true,
    rules: [
      { token: 'comment', foreground: '6B7C8F', fontStyle: 'italic' },
      { token: 'keyword', foreground: '6EE7B7' },
      { token: 'string', foreground: 'A7F3D0' },
      { token: 'number', foreground: 'F0B45A' },
      { token: 'type', foreground: 'C4B5FD' },
      { token: 'identifier', foreground: 'E6EDF3' },
    ],
    colors: {
      'editor.background': '#0B0D10', 'editor.foreground': '#DCE3EA',
      'editorLineNumber.foreground': '#46515D', 'editorLineNumber.activeForeground': '#9BA6B2',
      'editorCursor.foreground': '#34D399', 'editor.selectionBackground': '#34D39944',
      'editor.lineHighlightBackground': '#151A20', 'editorIndentGuide.background': '#29323C',
      'editorGutter.background': '#0B0D10', 'editorWidget.background': '#171C22',
      'editorSuggestWidget.background': '#171C22', 'editorSuggestWidget.border': '#29323C',
      'editorSuggestWidget.selectedBackground': '#1D3A30',
      'editorHoverWidget.background': '#171C22', 'editorHoverWidget.border': '#29323C',
    },
  });
}

const LANGUAGE_SERVICE = { status: null, cache: new Map() };

function languageServiceLanguage(model) {
  return model?.__pltLanguageId || state.workspace?.languageId || 'java';
}

function languageServiceRange(monaco, model, position) {
  const word = model.getWordUntilPosition(position);
  return new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
}

function completionKind(monaco, kindName) {
  const normalized = String(kindName || 'Text');
  const key = normalized.charAt(0).toUpperCase() + normalized.slice(1);
  return monaco.languages.CompletionItemKind[key] || monaco.languages.CompletionItemKind.Text;
}

function setLanguageServiceBadge(text, cls = '') {
  const el = document.getElementById('lang-service');
  if (!el) return;
  el.textContent = text;
  el.className = `lang-service ${cls}`.trim();
}

async function refreshLanguageServiceStatus() {
  const el = document.getElementById('lang-service');
  try {
    const data = await api('/ide/status');
    LANGUAGE_SERVICE.status = data;
    const language = state.workspace?.languageId || 'java';
    const engine = data?.engines?.[language];
    if (engine?.available) {
      setLanguageServiceBadge(engine.tool || engine.engine || 'language service', 'ok');
      if (el) el.title = `${engine.tool || engine.engine} ${engine.version || ''} — real completion and Ctrl+click navigation`;
    } else {
      setLanguageServiceBadge('snippets only', 'warn');
      if (el) el.title = engine?.error || 'The language service for this track is unavailable. Snippets remain available.';
    }
  } catch (err) {
    setLanguageServiceBadge('offline', 'warn');
    if (el) el.title = err.message || 'Language service status unavailable.';
  }
}

function languageServiceCacheKey(languageId, code, line, column) {
  let hash = 2166136261;
  for (let i = 0; i < code.length; i++) {
    hash ^= code.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `${languageId}:${line}:${column}:${hash >>> 0}:${code.length}`;
}

async function requestLanguageService(mode, model, position, token) {
  const languageId = languageServiceLanguage(model);
  const code = model.getValue();
  const line = position.lineNumber;
  const column = position.column;
  const key = `${mode}:${languageServiceCacheKey(languageId, code, line, column)}`;
  const cached = LANGUAGE_SERVICE.cache.get(key);
  if (cached && Date.now() - cached.at < 20000) return cached.data;
  const controller = new AbortController();
  const cancel = token?.onCancellationRequested?.(() => controller.abort());
  try {
    const data = await api(`/ide/${mode}`, {
      method: 'POST',
      body: { languageId, code, line, column },
      signal: controller.signal,
    });
    LANGUAGE_SERVICE.cache.set(key, { at: Date.now(), data });
    if (LANGUAGE_SERVICE.cache.size > 80) {
      const oldest = [...LANGUAGE_SERVICE.cache.entries()].sort((a, b) => a[1].at - b[1].at)[0];
      if (oldest) LANGUAGE_SERVICE.cache.delete(oldest[0]);
    }
    if (data?.engine) setLanguageServiceBadge(data.engine, data.ok ? 'ok' : 'warn');
    return data;
  } catch (err) {
    if (err?.name === 'AbortError') return null;
    setLanguageServiceBadge('fallback', 'warn');
    return { ok: false, error: err.message };
  } finally {
    cancel?.dispose?.();
  }
}

function remoteSuggestions(monaco, model, position, data) {
  const range = languageServiceRange(monaco, model, position);
  return (Array.isArray(data?.items) ? data.items : [])
    .map((item) => {
      const label = String(item.label || '').trim();
      if (!label) return null;
      const filterText = String(item.filterText || label.split('(')[0]).trim() || label;
      return {
        label,
        filterText,
        kind: completionKind(monaco, item.kind),
        detail: item.detail || '',
        documentation: item.documentation || undefined,
        insertText: item.insertText || label,
        range,
        sortText: `0${label}`,
        insertTextRules: item.snippet
          ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
          : undefined,
      };
    })
    .filter(Boolean);
}
function snippetSuggestions(monaco, model, position, entries) {
  const range = languageServiceRange(monaco, model, position);
  return entries.map((entry) => ({
    ...entry,
    range,
    sortText: `z${entry.label}`,
    detail: `${entry.detail} · snippet`,
  }));
}

function registerEditorAssist(monaco) {
  if (window.__pltAssistRegistered) return;
  window.__pltAssistRegistered = true;
  const kind = (name) => monaco.languages.CompletionItemKind[name] || monaco.languages.CompletionItemKind.Text;
  const snippet = (label, insertText, detail, kindName = 'Snippet') => ({
    label, insertText, detail, kind: kind(kindName),
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
  });
  const plain = (label, detail, kindName = 'Keyword') => ({
    label, insertText: label, detail, kind: kind(kindName),
  });

  const snippets = {
    java: [
      snippet('main', 'public static void main(String[] args) {\n\t$0\n}', 'Java entry point', 'Snippet'),
      snippet('psvm', 'public static void main(String[] args) {\n\t$0\n}', 'Java entry point', 'Snippet'),
      snippet('sout', 'System.out.println(${1:value});', 'Print a line', 'Snippet'),
      snippet('soutf', 'System.out.printf("${1:%s}\\n", ${2:value});', 'Formatted print', 'Snippet'),
      snippet('scanner', 'Scanner sc = new Scanner(System.in);', 'Read from stdin', 'Snippet'),
      snippet('fori', 'for (int i = 0; i < ${1:n}; i++) {\n\t$0\n}', 'Indexed for loop', 'Snippet'),
      snippet('foreach', 'for (${1:Type} ${2:item} : ${3:items}) {\n\t$0\n}', 'Enhanced for loop', 'Snippet'),
      snippet('while', 'while (${1:condition}) {\n\t$0\n}', 'While loop', 'Snippet'),
      snippet('if', 'if (${1:condition}) {\n\t$0\n}', 'If statement', 'Snippet'),
      snippet('class', 'public class ${1:Main} {\n\tpublic static void main(String[] args) {\n\t\t$0\n\t}\n}', 'Public class with main', 'Snippet'),
      snippet('try', 'try {\n\t$0\n} catch (Exception e) {\n\te.printStackTrace();\n}', 'Try/catch block', 'Snippet'),
      plain('int', '32-bit integer type', 'TypeParameter'),
      plain('long', '64-bit integer type', 'TypeParameter'),
      plain('double', 'Double-precision number', 'TypeParameter'),
      plain('boolean', 'true/false type', 'TypeParameter'),
      plain('String', 'Text type', 'TypeParameter'),
      plain('char', 'Single character type', 'TypeParameter'),
      plain('Scanner', 'Standard input helper', 'Class'),
      plain('Math', 'Math helpers (Math.max, Math.abs, ...)', 'Class'),
      plain('Integer.parseInt', 'Convert text to int', 'Method'),
      plain('System.out.print', 'Print without a newline', 'Method'),
      plain('System.out.println', 'Print with a newline', 'Method'),
      plain('new', 'Create an object', 'Keyword'),
      plain('return', 'Return from a method', 'Keyword'),
      plain('static', 'Class-level member', 'Keyword'),
      plain('final', 'Constant / non-reassignable', 'Keyword'),
      plain('import', 'Import a package', 'Keyword'),
    ],
    python: [
      snippet('ifmain', 'if __name__ == "__main__":\n\t$0', 'Script entry point'),
      snippet('for', 'for ${1:item} in ${2:items}:\n\t$0', 'For loop'),
      snippet('forrange', 'for ${1:i} in range(${2:n}):\n\t$0', 'Range loop'),
      snippet('while', 'while ${1:condition}:\n\t$0', 'While loop'),
      snippet('if', 'if ${1:condition}:\n\t$0', 'If statement'),
      snippet('def', 'def ${1:function_name}(${2:args}):\n\t$0', 'Function definition'),
      snippet('try', 'try:\n\t$0\nexcept Exception as exc:\n\tprint(exc)', 'Try/except block'),
      snippet('print', 'print(${1:value})', 'Print to stdout'),
      plain('print', 'Print to stdout', 'Function'),
      plain('input', 'Read a line from stdin', 'Function'),
      plain('int', 'Convert to integer', 'Function'),
      plain('float', 'Convert to float', 'Function'),
      plain('str', 'Convert to string', 'Function'),
      plain('len', 'Length of a sequence', 'Function'),
      plain('range', 'Integer range', 'Function'),
      plain('sum', 'Sum of a sequence', 'Function'),
      plain('sorted', 'Return a sorted list', 'Function'),
      plain('enumerate', 'Index/value pairs', 'Function'),
      plain('split', 'Split a string', 'Method'),
      plain('append', 'Add to a list', 'Method'),
      plain('map', 'Apply a function to items', 'Function'),
      plain('True', 'Boolean true', 'Keyword'),
      plain('False', 'Boolean false', 'Keyword'),
      plain('None', 'No value', 'Keyword'),
      plain('return', 'Return from a function', 'Keyword'),
      plain('import', 'Import a module', 'Keyword'),
    ],
    cpp: [
      snippet('#include <stdio.h>', '#include <stdio.h>\n', 'C standard I/O header'),
      snippet('#include <stdlib.h>', '#include <stdlib.h>\n', 'C standard library header'),
      snippet('#include <iostream>', '#include <iostream>\n', 'C++ I/O header'),
      snippet('main', 'int main(void) {\n\t$0\n\treturn 0;\n}', 'C entry point'),
      snippet('maincpp', 'int main() {\n\t$0\n\treturn 0;\n}', 'C++ entry point'),
      snippet('printf', 'printf("${1:%d}\\n", ${2:value});', 'C formatted output'),
      snippet('scanf', 'scanf("${1:%d}", &${2:value});', 'C formatted input'),
      snippet('cout', 'std::cout << ${1:value} << "\\n";', 'C++ output'),
      snippet('cin', 'std::cin >> ${1:value};', 'C++ input'),
      snippet('for', 'for (int i = 0; i < ${1:n}; i++) {\n\t$0\n}', 'Indexed for loop'),
      snippet('while', 'while (${1:condition}) {\n\t$0\n}', 'While loop'),
      snippet('if', 'if (${1:condition}) {\n\t$0\n}', 'If statement'),
      plain('int', 'Integer type', 'TypeParameter'),
      plain('double', 'Double-precision number', 'TypeParameter'),
      plain('char', 'Character type', 'TypeParameter'),
      plain('float', 'Single-precision number', 'TypeParameter'),
      plain('long', 'Long integer type', 'TypeParameter'),
      plain('void', 'No return value', 'TypeParameter'),
      plain('return', 'Return from a function', 'Keyword'),
      plain('sizeof', 'Size of a type/value', 'Keyword'),
      plain('std::string', 'C++ string type', 'Class'),
      plain('std::vector', 'C++ dynamic array', 'Class'),
      plain('std::endl', 'Flush and newline', 'Constant'),
      plain('auto', 'Deduce the type', 'Keyword'),
      plain('include', 'Include a header', 'Keyword'),
    ],
  };

  for (const language of ['java', 'python', 'cpp']) {
    const entries = snippets[language] || [];
    monaco.languages.registerCompletionItemProvider(language, {
      triggerCharacters: ['.', '>', ':', '#', '/'],
      async provideCompletionItems(model, position, context, token) {
        const local = snippetSuggestions(monaco, model, position, entries);
        const data = await requestLanguageService('complete', model, position, token);
        if (token?.isCancellationRequested) return { suggestions: [] };
        const remote = remoteSuggestions(monaco, model, position, data);
        // Real language-server items sort first; snippets remain available as
        // a deliberate fallback, especially for languages without an engine.
        return { suggestions: [...remote, ...local], incomplete: false };
      },
    });

    monaco.languages.registerDefinitionProvider(language, {
      async provideDefinition(model, position, token) {
        const data = await requestLanguageService('definition', model, position, token);
        if (token?.isCancellationRequested || !data?.found) return null;
        const definition = Array.isArray(data.items) ? data.items[0] : data;
        if (!definition) return null;
        if (data.external || definition.modulePath) {
          const where = data.container || data.file || definition.modulePath || definition.description || 'outside this file';
          toast(`${definition.name || 'This symbol'} is defined in ${where}.`, 'ok');
          return null;
        }
        if (!definition.line || !definition.column) return null;
        const word = model.getWordUntilPosition(position);
        const length = Math.max(1, String(definition.name || word.word || '').length);
        return {
          uri: model.uri,
          range: new monaco.Range(
            definition.line, definition.column,
            definition.line, definition.column + length,
          ),
        };
      },
    });
  }
}

function clearEditorDiagnostics() {
  const model = activeModel();
  if (!model || !window.monaco) return;
  try { window.monaco.editor.setModelMarkers(model, 'plt-diagnostics', []); } catch (_) {}
}

function applyEditorDiagnostics(diagnostics) {
  const model = activeModel();
  if (!model || !window.monaco) return;
  const list = Array.isArray(diagnostics) ? diagnostics : [];
  try {
    const markers = list
      .filter((d) => d && Number(d.line) > 0)
      .map((d) => ({
        severity: d.severity === 'warning' ? window.monaco.MarkerSeverity.Warning
          : d.severity === 'info' ? window.monaco.MarkerSeverity.Info
            : window.monaco.MarkerSeverity.Error,
        message: d.message || 'Compilation error',
        source: d.source || 'compiler',
        startLineNumber: Number(d.line),
        startColumn: Math.max(1, Number(d.column) || 1),
        endLineNumber: Number(d.line),
        endColumn: Math.max(2, (Number(d.column) || 1) + 1),
      }));
    window.monaco.editor.setModelMarkers(model, 'plt-diagnostics', markers);
    if (markers.length && state.editor) {
      state.editor.revealLineInCenter(markers[0].startLineNumber);
      state.editor.setPosition({ lineNumber: markers[0].startLineNumber, column: markers[0].startColumn });
    }
  } catch (_) {}
}

function diagnosticBlock(diagnostics) {
  if (!Array.isArray(diagnostics) || diagnostics.length === 0) return '';
  const rows = diagnostics.map((d) => {
    const line = Number(d.line) || 1;
    const column = Number(d.column) || 1;
    return `<button type="button" class="diag-item" data-diag-line="${line}" data-diag-column="${column}">
      <span class="diag-loc">${esc(d.file || 'source')}:${line}:${column}</span>
      <span class="diag-msg">${esc(d.message || 'Compilation error')}</span>
    </button>`;
  }).join('');
  return `<div class="diag-list"><div class="diag-title">Compiler diagnostics · click a line to jump</div>${rows}</div>`;
}

function bindConsoleDiagnostics() {
  for (const id of ['console', 'learning-output']) {
    const box = document.getElementById(id);
    if (!box || box.dataset.diagBound) continue;
    box.dataset.diagBound = '1';
    box.addEventListener('click', (event) => {
      const target = event.target.closest('[data-diag-line]');
      if (!target || !state.editor) return;
      const lineNumber = Math.max(1, Number(target.dataset.diagLine) || 1);
      const column = Math.max(1, Number(target.dataset.diagColumn) || 1);
      try {
        state.editor.revealPositionInCenter({ lineNumber, column });
        state.editor.setPosition({ lineNumber, column });
        state.editor.focus();
      } catch (_) {}
    });
  }
}

function showShortcuts() {
  const existing = document.getElementById('shortcuts-dialog');
  if (existing) { existing.close(); return; }
  const dialog = document.createElement('dialog');
  dialog.id = 'shortcuts-dialog';
  dialog.className = 'modal shortcuts-modal';
  dialog.setAttribute('aria-labelledby', 'shortcuts-title');
  dialog.innerHTML = `<div class="modal-card">
    <div class="modal-head">
      <h3 id="shortcuts-title">Keyboard shortcuts</h3>
      <button class="icon-btn" type="button" data-shortcuts-close aria-label="Close keyboard shortcuts">✕</button>
    </div>
    <p class="modal-hint">These work while a question editor is open. On macOS, use Cmd instead of Ctrl.</p>
    <div class="table-wrap">
      <table class="table shortcut-table">
        <thead><tr><th scope="col">Keys</th><th scope="col">Action</th></tr></thead>
        <tbody>${SHORTCUTS.map(([keys, action]) => `<tr><td><kbd>${esc(keys)}</kbd></td><td>${esc(action)}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="modal-actions"><button class="btn btn-primary btn-sm" type="button" data-shortcuts-close>Got it</button></div>
  </div>`;
  app.appendChild(dialog);
  dialog.querySelectorAll('[data-shortcuts-close]').forEach((btn) => btn.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('close', () => dialog.remove());
  dialog.showModal();
  dialog.querySelector('[data-shortcuts-close]')?.focus();
}

async function mountWorkspaceEditor(q, workspace) {
  const host = document.getElementById('editor-host');
  if (!host) return;
  state.editorQuestion = q.id;
  state.dirty = false;
  state.lastSavedAt = Date.now();
  const language = workspace.languageId || q.language?.id || 'java';
  try {
    await ensureMonaco();
    if (!document.getElementById('editor-host') || state.editorQuestion !== q.id) return;
    defineIdeTheme(window.monaco);
    registerEditorAssist(window.monaco);
    state.editor = window.monaco.editor.create(host, {
      model: null,
      language: MONACO_LANGUAGE[language] || 'java',
      theme: 'plt-dark', automaticLayout: true, minimap: { enabled: false },
      fontSize: 15, lineHeight: 24, fontFamily: 'Cascadia Code, JetBrains Mono, Consolas, monospace',
      scrollBeyondLastLine: false, smoothScrolling: true, padding: { top: 12, bottom: 12 },
      renderLineHighlight: 'line', tabSize: 4, insertSpaces: true, wordWrap: 'off',
      scrollbar: { verticalScrollbarSize: 9, horizontalScrollbarSize: 9 },
      matchBrackets: 'always',
      autoClosingBrackets: 'always',
      autoClosingQuotes: 'always',
      autoIndent: 'full',
      autoSurround: 'languageDefined',
      bracketPairColorization: { enabled: true },
      guides: { bracketPairs: true, indentation: true, highlightActiveIndentation: true },
      folding: true,
      showFoldingControls: 'always',
      stickyScroll: { enabled: true },
      linkedEditing: true,
      formatOnPaste: true,
      formatOnType: true,
      suggestOnTriggerCharacters: true,
      quickSuggestions: { other: true, comments: false, strings: false },
      tabCompletion: 'on',
      snippetSuggestions: 'top',
      wordBasedSuggestions: 'currentDocument',
      acceptSuggestionOnEnter: 'on',
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      renderWhitespace: 'selection',
      rulers: [100],
      overviewRulerBorder: false,
      scrollBeyondLastColumn: 8,
    });
    // Monaco owns the keyboard while the editor has focus and stops most
    // handled keydowns before they reach the document listener. Register the
    // IDE shortcuts as editor commands so they work from inside the editor.
    const km = window.monaco.KeyMod;
    const kc = window.monaco.KeyCode;
    state.editor.addCommand(km.CtrlCmd | kc.Enter, () => runCode(q));
    state.editor.addCommand(km.CtrlCmd | km.Shift | kc.Enter, () => submitCode(q));
    state.editor.addCommand(km.CtrlCmd | kc.KeyS, () => saveFile(state.activeFileId, { silent: false }));
    state.editor.addCommand(km.CtrlCmd | km.Alt | kc.KeyN, () => createFile(q));
    state.editor.addCommand(km.Shift | km.Alt | kc.KeyF, () => formatActiveFile());
    state.editor.onDidChangeModelContent(() => {
      if (state.editorQuestion !== q.id) return;
      markFileDirty(state.activeFileId);
    });
    state.editor.onDidChangeCursorPosition(() => {
      if (!state.activeFileId || !state.editor) return;
      const pos = state.editor.getPosition();
      state.fileViewStates.set(state.activeFileId, { ...(state.fileViewStates.get(state.activeFileId) || {}), position: pos });
    });
    await openFile(state.activeFileId, { focus: false });
    setAutosave('Workspace ready');
    refreshLanguageServiceStatus();
  } catch (err) {
    host.innerHTML = `<textarea class="fallback-editor" id="fallback-editor" spellcheck="false" aria-label="Code editor"></textarea>`;
    const fallback = document.getElementById('fallback-editor');
    fallback.value = activeFile()?.content || '';
    fallback.addEventListener('input', () => markFileDirty(state.activeFileId));
    setAutosave('Plain editor (Monaco unavailable)', 'dirty');
  }
}

function modelForFile(file) {
  if (!window.monaco) return null;
  let model = state.fileModels.get(file.id);
  if (model) return model;
  const language = MONACO_LANGUAGE[state.workspace?.languageId] || 'java';
  model = window.monaco.editor.createModel(
    file.content || '',
    language,
    window.monaco.Uri.parse(`inmemory://plt/${encodeURIComponent(state.workspace?.id || 'ws')}/${encodeURIComponent(file.id)}/${encodeURIComponent(fileNameOf(file.path))}`),
  );
  // Monaco has no separate C mode, so remember the real track language for the
  // language-service requests (C and C++ both use the cpp grammar).
  model.__pltLanguageId = state.workspace?.languageId || 'java';
  state.fileModels.set(file.id, model);
  return model;
}

async function openFile(fileId, { focus = false } = {}) {
  if (!fileId || fileId === state.activeFileId && state.editor?.getModel()) {
    updateIdeHeader();
    renderFileTree();
    renderTabs();
    return;
  }
  if (state.activeFileId && state.fileDirty.has(state.activeFileId)) {
    const ok = await saveFile(state.activeFileId, { silent: true });
    if (!ok && state.fileDirty.has(state.activeFileId)) return;
  }
  const file = state.workspaceFiles.find((f) => f.id === fileId);
  if (!file) return;
  if (!state.openFileIds.includes(fileId)) state.openFileIds.push(fileId);
  state.activeFileId = fileId;
  const model = modelForFile(file);
  if (state.editor && model) {
    state.editor.setModel(model);
    const view = state.fileViewStates.get(fileId);
    if (view?.position) {
      try { state.editor.setPosition(view.position); } catch (_) {}
    }
    clearEditorDiagnostics();
    if (focus) state.editor.focus();
  }
  updateIdeHeader();
  renderFileTree();
  renderTabs();
}

async function createFile(q) {
  const languageId = state.workspace?.languageId || q.language?.id || 'java';
  let initial = '';
  let error = '';
  for (;;) {
    const pathValue = await fileDialog({
      title: 'New file',
      hint: `Use the correct extension for ${fileRules(languageId).label}. Java files must be named after their public class.`,
      initial,
      confirmLabel: 'Create file',
      error,
    });
    if (!pathValue) return;
    const check = validateClientFileName(languageId, pathValue);
    if (!check.ok) { initial = pathValue; error = check.error; continue; }
    try {
      const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/files`, {
        method: 'POST', body: { path: check.path, content: starterForNewFile(languageId, check.path) },
      });
      state.workspaceFiles = res.workspace.files;
      state.workspace = res.workspace;
      state.openFileIds.push(res.file.id);
      await openFile(res.file.id, { focus: true });
      toast(`Created ${check.path}.`);
      return;
    } catch (err) {
      initial = pathValue;
      error = err.message;
    }
  }
}

async function renameFile(fileId) {
  const file = state.workspaceFiles.find((f) => f.id === fileId);
  if (!file) return;
  const languageId = state.workspace?.languageId || 'java';
  let initial = file.path;
  let error = '';
  for (;;) {
    const pathValue = await fileDialog({
      title: 'Rename file',
      hint: languageId === 'java' ? 'If the public class name differs from the new file name, it will be renamed too.' : 'Existing files are never overwritten silently.',
      initial,
      confirmLabel: 'Rename',
      error,
    });
    if (!pathValue) return;
    const check = validateClientFileName(languageId, pathValue);
    if (!check.ok) { initial = pathValue; error = check.error; continue; }
    let content = state.fileModels.get(file.id)?.getValue() ?? file.content;
    if (languageId === 'java') {
      const publicType = javaPublicTypeClient(content);
      const newBase = fileNameOf(check.path).replace(/\.java$/i, '');
      if (publicType && publicType !== newBase) {
        content = content.replace(
          new RegExp(`(public\\s+(?:final\\s+|abstract\\s+|sealed\\s+|non-sealed\\s+)?(?:class|interface|enum|record)\\s+)${publicType}\\b`),
          `$1${newBase}`,
        );
      }
    }
    try {
      const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/files/${encodeURIComponent(file.id)}`, {
        method: 'PUT', body: { path: check.path, content },
      });
      state.workspaceFiles = res.workspace.files;
      state.workspace = res.workspace;
      const model = state.fileModels.get(file.id);
      if (model && model.getValue() !== content) model.setValue(content);
      state.fileDirty.delete(file.id);
      state.dirty = state.fileDirty.size > 0;
      updateIdeHeader();
      renderFileTree();
      renderTabs();
      toast(`Renamed to ${check.path}.`);
      return;
    } catch (err) {
      initial = pathValue;
      error = err.message;
    }
  }
}

async function deleteFile(fileId) {
  const file = state.workspaceFiles.find((f) => f.id === fileId);
  if (!file) return;
  if (state.workspaceFiles.length <= 1) { toast('A project must keep at least one file.', 'err'); return; }
  if (state.fileDirty.has(fileId) && !confirm(`${file.path} has unsaved changes. Delete it anyway?`)) return;
  if (!confirm(`Delete ${file.path}? This cannot be undone.`)) return;
  try {
    const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/files/${encodeURIComponent(fileId)}`, { method: 'DELETE' });
    const model = state.fileModels.get(fileId);
    if (model) { try { model.dispose(); } catch (_) {} state.fileModels.delete(fileId); }
    state.fileDirty.delete(fileId);
    state.fileViewStates.delete(fileId);
    state.openFileIds = state.openFileIds.filter((id) => id !== fileId);
    state.workspaceFiles = res.workspace.files;
    state.workspace = res.workspace;
    if (state.activeFileId === fileId) {
      state.activeFileId = null;
      await openFile(res.workspace.entryFileId || res.workspace.files[0].id, { focus: true });
    } else {
      updateIdeHeader();
      renderFileTree();
      renderTabs();
    }
    toast(`Deleted ${file.path}.`);
  } catch (err) { toast(err.message, 'err'); }
}

async function setEntryFile(fileId) {
  const file = state.workspaceFiles.find((f) => f.id === fileId);
  if (!file) return;
  if (state.workspace.languageId === 'java') {
    const content = state.fileModels.get(fileId)?.getValue() ?? file.content;
    if (!/\bstatic\s+void\s+main\s*\(/.test(content) && !confirm(`${file.path} has no main method. Use it as the entry file anyway?`)) return;
  }
  try {
    const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/entry`, { method: 'POST', body: { fileId } });
    state.workspace = res.workspace;
    state.workspaceFiles = res.workspace.files;
    updateIdeHeader();
    renderFileTree();
    renderTabs();
    toast(`${file.path} is now the entry file.`);
  } catch (err) { toast(err.message, 'err'); }
}

function formatBraceCode(code) {
  const lines = String(code || '').split('\n');
  let indent = 0;
  const out = [];
  for (const raw of lines) {
    const text = raw.trim();
    if (!text) { out.push(''); continue; }
    if (/^[}\])]/.test(text)) indent = Math.max(0, indent - 1);
    out.push('    '.repeat(indent) + text);
    const opens = (text.match(/[({[]/g) || []).length;
    const closes = (text.match(/[)}\]]/g) || []).length;
    indent = Math.max(0, indent + opens - closes);
  }
  return out.join('\n');
}

function formatActiveFile() {
  const language = state.workspace?.languageId;
  if (language === 'python') {
    toast('Python indentation is meaningful. Use Tab to indent the block you are editing.');
    return;
  }
  const model = activeModel();
  if (!model) return;
  const formatted = formatBraceCode(model.getValue());
  if (formatted !== model.getValue()) {
    model.setValue(formatted);
    markFileDirty(state.activeFileId);
    toast('Formatted the active file.');
  } else {
    toast('The file is already formatted.');
  }
}

const RUN_STATUS = {
  queued: { label: 'Queued', cls: 'status-queued' },
  compiling: { label: 'Compiling', cls: 'status-running' },
  running: { label: 'Running', cls: 'status-running' },
  waiting: { label: 'Waiting for input', cls: 'status-waiting' },
  stopping: { label: 'Stopping', cls: 'status-stopping' },
  success: { label: 'Finished', cls: 'status-success' },
  runtime_error: { label: 'Runtime error', cls: 'status-error' },
  compile_error: { label: 'Compilation error', cls: 'status-error' },
  memory_limit_exceeded: { label: 'Memory limit exceeded', cls: 'status-error' },
  time_limit_exceeded: { label: 'Time limit exceeded', cls: 'status-error' },
  output_limit_exceeded: { label: 'Output limit exceeded', cls: 'status-error' },
  cancelled: { label: 'Stopped', cls: 'status-stopped' },
  error: { label: 'Execution error', cls: 'status-error' },
};

function consoleBox() { return document.getElementById('console'); }
function consoleTerminal() {
  const box = consoleBox();
  if (!box) return null;
  let terminal = document.getElementById('console-terminal');
  if (!terminal) {
    box.innerHTML = '';
    terminal = document.createElement('div');
    terminal.id = 'console-terminal';
    terminal.className = 'console-terminal';
    box.appendChild(terminal);
  }
  return terminal;
}
function consoleNearBottom() {
  const box = consoleBox();
  if (!box) return true;
  return box.scrollHeight - box.scrollTop - box.clientHeight < 60;
}
function consoleScroll(force = false) {
  const box = consoleBox();
  if (!box) return;
  if (force || consoleNearBottom()) box.scrollTop = box.scrollHeight;
}
function consoleReset({ note = '' } = {}) {
  const box = consoleBox();
  if (!box) return;
  box.innerHTML = '<div class="console-terminal" id="console-terminal"></div>';
  if (note) consoleAppendSystem(note);
  const exit = document.getElementById('console-exit');
  if (exit) exit.textContent = 'Not running';
  const time = document.getElementById('console-time');
  if (time) time.textContent = '';
}
function consoleAppendText(text, kind = 'out') {
  const value = String(text ?? '');
  if (!value) return;
  const terminal = consoleTerminal();
  if (!terminal) return;
  const span = document.createElement('span');
  span.className = kind === 'err' ? 'console-stream console-err-line'
    : kind === 'compile' ? 'console-stream console-compile-line'
      : 'console-stream console-out-line';
  span.textContent = value;
  terminal.appendChild(span);
  consoleScroll();
}
function consoleAppendInput(text) {
  const terminal = consoleTerminal();
  if (!terminal) return;
  const raw = String(text ?? '');
  const hadNewline = /\n$/.test(raw);
  const shown = raw.replace(/\r?\n$/, '');
  const row = document.createElement('div');
  row.className = 'console-input-echo';
  const caret = document.createElement('span');
  caret.className = 'console-input-caret';
  caret.textContent = '›';
  const value = document.createElement('span');
  value.textContent = shown;
  row.append(caret, value);
  if (hadNewline) {
    const enter = document.createElement('span');
    enter.className = 'console-enter-mark';
    enter.textContent = '↵';
    row.appendChild(enter);
  } else if (shown) {
    const noNl = document.createElement('span');
    noNl.className = 'console-no-newline';
    noNl.textContent = ' (no newline)';
    row.appendChild(noNl);
  }
  terminal.appendChild(row);
  consoleScroll();
}
function consoleAppendSystem(text, kind = '') {
  const terminal = consoleTerminal();
  if (!terminal) return;
  const row = document.createElement('div');
  row.className = `console-system${kind ? ` console-${kind}` : ''}`;
  row.textContent = String(text ?? '');
  terminal.appendChild(row);
  consoleScroll();
}
function consoleAppendHtml(html) {
  const terminal = consoleTerminal();
  if (!terminal || !html) return;
  const row = document.createElement('div');
  row.className = 'console-extra';
  row.innerHTML = html;
  terminal.appendChild(row);
  consoleScroll();
}
function consoleSetStatus(key, label) {
  const status = document.getElementById('console-status');
  const meta = RUN_STATUS[key] || RUN_STATUS.running;
  if (status) {
    status.textContent = label || meta.label;
    status.className = `console-status ${meta.cls}`;
  }
  const panel = document.getElementById('console-panel');
  if (panel) panel.dataset.status = key;
}
function consoleSetExit(text) {
  const exit = document.getElementById('console-exit');
  if (exit) exit.textContent = text;
}
function setRunControls(running, acceptingInput = false) {
  const runBtn = document.getElementById('run-btn');
  const submitBtn = document.getElementById('submit-btn');
  const stopBtn = document.getElementById('stop-btn');
  const stdin = document.getElementById('stdin');
  const input = document.getElementById('console-input');
  const send = document.getElementById('console-send-btn');
  const eof = document.getElementById('console-eof-btn');
  if (runBtn) { runBtn.disabled = running; runBtn.textContent = running ? 'Running…' : 'Run ▷'; }
  if (submitBtn) submitBtn.disabled = running;
  if (stopBtn) stopBtn.disabled = !running;
  if (stdin) stdin.disabled = running;
  if (input) {
    input.disabled = !acceptingInput;
    input.placeholder = acceptingInput ? 'Type program input and press Enter' : 'Start a run to enter program input';
  }
  if (send) send.disabled = !acceptingInput;
  if (eof) eof.disabled = !running;
}
function stopActiveExecution({ silent = false, cancel = true } = {}) {
  const run = state.execution;
  if (!run) return;
  state.execution = null;
  run.terminal = true;
  run.accepting = false;
  clearInterval(run.timer);
  clearTimeout(run.reconnectTimer);
  try { run.es?.close(); } catch (_) {}
  if (cancel && run.sessionId) {
    fetch(`/api/execute/sessions/${encodeURIComponent(run.sessionId)}/cancel`, {
      method: 'POST', credentials: 'same-origin', keepalive: true,
    }).catch(() => {});
  }
  setRunControls(false, false);
  if (!silent) {
    consoleSetStatus('cancelled', 'Stopped');
    consoleSetExit('Run stopped by user');
    toast('Run stopped.');
  }
}
function focusConsoleInput() {
  const input = document.getElementById('console-input');
  if (!input || input.disabled) return;
  const active = document.activeElement;
  const insideConsole = active && document.getElementById('console-panel')?.contains(active);
  const editorFocused = active && (active.closest?.('.monaco-editor') || active.tagName === 'TEXTAREA' || active.tagName === 'INPUT');
  if (!editorFocused || insideConsole) input.focus({ preventScroll: true });
}

function consoleWrite(html) {
  const box = document.getElementById('console');
  if (box) box.innerHTML = html;
}

function showRunResult(res) {
  const status = res.status || (res.compileError ? 'compile_error'
    : res.timedOut ? 'time_limit_exceeded' : res.ok ? 'success' : 'runtime_error');
  const diagnostics = Array.isArray(res.diagnostics) ? res.diagnostics : [];
  const blocks = [];
  if (status === 'success') blocks.push(`<div class="verdict verdict-pass">Run Successful</div><div class="console-note">The program executed. Use Submit to grade it against all public and hidden tests.</div>`);
  else if (status === 'compile_error') blocks.push(`<div class="verdict verdict-fail">Compilation Error</div>`);
  else if (status === 'memory_limit_exceeded') blocks.push(`<div class="verdict verdict-fail">Memory Limit Exceeded — the program tried to use more memory than the runtime allows.</div>`);
  else if (status === 'time_limit_exceeded') blocks.push(`<div class="verdict verdict-fail">Time Limit Exceeded — the program ran longer than the execution limit.</div>`);
  else if (status === 'output_limit_exceeded') blocks.push(`<div class="verdict verdict-fail">Output Limit Exceeded — the program produced more than 64 KiB of output.</div>`);
  else if (status === 'error') blocks.push(`<div class="verdict verdict-fail">Internal Error</div>`);
  else blocks.push(`<div class="verdict verdict-fail">Runtime Error</div>`);
  if (diagnostics.length) blocks.push(diagnosticBlock(diagnostics));
  if (res.stdout) blocks.push(`<pre class="console-block console-out">${esc(res.stdout)}</pre>`);
  if (res.stderr) blocks.push(`<pre class="console-block console-err">${esc(res.stderr)}</pre>`);
  if (res.executionMode === 'remote-paiza') blocks.push(`<div class="console-note">C/C++ used the bounded remote fallback; source and input were sent to Paiza.</div>`);
  if (status === 'success' && !res.stdout) blocks.push(`<div class="console-note">Program finished with no output.</div>`);
  if (diagnostics.length) applyEditorDiagnostics(diagnostics);
  else clearEditorDiagnostics();
  const time = document.getElementById('console-time');
  if (time) time.textContent = res.durationMs != null ? `${res.durationMs} ms` : '';
  consoleWrite(blocks.join(''));
}

function explainCode(code, language) {
  const lines = String(code || '').split('\n');
  const notes = [];
  const push = (line, text, kind = '') => { if (text) notes.push({ line, text, kind }); };
  lines.forEach((raw, index) => {
    const line = raw.trim();
    const n = index + 1;
    if (!line) return;
    if (/^import\b/.test(line)) push(n, 'Imports a library so its classes or functions can be used below.');
    else if (/^(public\s+)?(final\s+|abstract\s+)?class\s+([A-Za-z_$][\w$]*)/.test(line)) {
      const m = line.match(/class\s+([A-Za-z_$][\w$]*)/);
      push(n, `Declares the class ${m ? m[1] : ''}. A class groups related data and behaviour.`);
    } else if (/\bstatic\s+void\s+main\s*\(/.test(line) || /^int\s+main\s*\(/.test(line) || /^def\s+main\s*\(/.test(line)) {
      push(n, 'This is the entry point: execution starts here when the program runs.');
    } else if (/\bScanner\b|\bcin\s*>>|\bscanf\s*\(|\binput\s*\(/.test(line)) {
      push(n, 'Reads input from standard input and stores it in a variable.');
    } else if (/^for\s*\(|^for\s+\w+\s+in\b/.test(line)) {
      push(n, 'Starts a loop that repeats the indented/braced block for each value.');
    } else if (/^while\s*\(|^while\s+\w+/.test(line)) {
      push(n, 'Repeats the block while the condition remains true. Make sure the condition eventually becomes false.');
    } else if (/^if\s*\(|^if\s+\w+.*:/.test(line)) {
      push(n, 'A conditional branch: the block runs only when the condition is true.');
    } else if (/^else\b/.test(line)) {
      push(n, 'Runs when the matching if condition was false.');
    } else if (/^return\b/.test(line)) {
      push(n, 'Returns a value to the caller and ends this function/method.');
    } else if (/^def\s+\w+/.test(line)) {
      push(n, 'Defines a reusable function. The body is the indented block below.');
    } else if (/(?:System\.out\.(?:print|println|printf)|\bprintf\s*\(|\bcout\s*<<|\bprint\s*\()/.test(line)) {
      push(n, 'Produces output. The text and values here are what the judge compares.');
    } else if (/\b(?:int|long|double|float|char|boolean|String|var|auto)\s+\w+/.test(line) || /^\w+\s*=\s*/.test(line)) {
      push(n, 'Declares or updates a variable — a named place in memory that stores a value.');
    } else if (/^[}\])]/.test(line)) {
      push(n, 'Closes the block above.');
    } else if (/^\/\//.test(line) || /^#/.test(line)) {
      push(n, 'A comment. The compiler ignores it; it is for humans.');
    }
  });
  if (!notes.length) return `<div class="empty small">No lines to explain yet. Write a little code first.</div>`;
  return `<div class="explain-list">${notes.map((note) => `<div class="explain-row ${note.kind}"><span class="explain-line">${note.line}</span><span>${esc(note.text)}</span></div>`).join('')}</div>`;
}

function mistakeAdvice(res) {
  if (!res) return { title: 'Run or submit first', body: 'Run your program, then open Mistake Detective. It reads the real compiler/runtime output.' };
  const diagnostics = Array.isArray(res.diagnostics) ? res.diagnostics : [];
  const d = diagnostics[0];
  const message = `${d?.message || res.stderr || ''}`;
  const line = d?.line || null;
  let title = 'Let’s debug this together';
  let body = 'Read the first error message from top to bottom. The compiler usually tells you the line and the symbol it does not understand.';
  if (res.status === 'compile_error') {
    title = 'Compilation error';
    if (/cannot find symbol|undefined reference|not defined/i.test(message)) body = 'A name is not declared, is misspelled, or is missing an import. Check that the variable/method exists and that its spelling matches exactly. In Java, remember that a variable declared inside one block is not visible outside it.';
    else if (/';' expected|expected ';'/i.test(message)) body = 'A statement is missing a semicolon. Look at the end of the line just before the reported position.';
    else if (/reached end of file|unexpected end|missing '}'/i.test(message)) body = 'A brace or parenthesis is not closed. Count the opening and closing braces, especially in nested if/for blocks.';
    else if (/public.*should be declared in|class .* is public/i.test(message)) body = 'The Java file name must match its public class. Rename the file or rename the public class so they match.';
    else if (/incompatible types|incompatible type|cannot convert/i.test(message)) body = 'You are assigning one type to another incompatible type. For example, a String cannot be stored in an int. Convert explicitly with Integer.parseInt(...) or change the variable type.';
    else if (/missing return statement/i.test(message)) body = 'A method promises to return a value, but some path reaches the end without a return. Add a return for every branch.';
    else if (/package .* does not exist/i.test(message)) body = 'An import points to a package that is not available. Check the spelling, or remove the import if it is not needed.';
    else if (/array required|not a statement|illegal start/i.test(message)) body = 'The syntax around this line is incomplete. Check brackets, assignment operators and that each statement is in the right place.';
  } else if (res.status === 'memory_limit_exceeded') {
    title = 'Memory limit exceeded';
    body = 'The program asked for more memory than the runtime allows. Check for an array or collection that grows without a bound, a recursive call that never stops, or a loop that stores every intermediate value when it only needs a running total.';
  } else if (res.status === 'runtime_error') {
    title = 'Runtime error';
    if (/ArithmeticException|divide by zero|division by zero/i.test(message)) body = 'The program divided by zero. Check the divisor before dividing and handle the zero case.';
    else if (/NullPointerException|null pointer/i.test(message)) body = 'A variable is null, but the program tried to use it. Make sure the object was created before calling a method on it.';
    else if (/IndexOutOfBounds|index out of range|out of bounds/i.test(message)) body = 'An array/list index is outside its valid range. Valid indexes start at 0 and end at length - 1.';
    else if (/NumberFormatException|invalid literal|ValueError/i.test(message)) body = 'The input was not a number in the expected format. Read the input as text first, then convert only the tokens you expect to be numeric.';
    else if (/NoSuchElement|EOF|end of file/i.test(message)) body = 'The program tried to read more input than was provided. Check how many values the input contains and how many reads your program performs.';
    else if (/StackOverflow|recursion/i.test(message)) body = 'The recursion never reached a base case, or the base case is wrong. Add/repair the stopping condition.';
  } else if (res.status === 'wrong_answer') {
    title = 'The output does not match the expected output';
    body = 'Compare the expected and actual output character by character. Common causes: extra labels, missing spaces, printing a prompt that the judge does not expect, integer vs decimal formatting, or reading the input in the wrong order.';
    if (res.requirementErrors?.length) {
      title = 'Tests pass, but a required construct is missing';
      body = res.requirementErrors.map((e) => e.message || e.label).join(' ');
    } else if (res.coverage?.sampleOnly) {
      title = 'Visible tests pass, hidden tests fail';
      body = 'Your program matches the visible examples but not every hidden case. It may be specialized to the sample inputs. Check the general rule: different values, zero/negative numbers, and boundary cases.';
    }
  } else if (res.status === 'time_limit_exceeded') {
    title = 'Time limit exceeded';
    body = 'A loop may never end, or the algorithm is too slow. Check that every loop changes its condition variable. For recursion, make sure each call moves toward the base case.';
  } else if (res.status === 'accepted') {
    title = 'Accepted — nice work';
    body = 'All public and hidden tests passed. Try explaining your solution aloud, then attempt a harder level or a different language.';
  }
  return { title, body, line };
}

function renderLearningOutput(html) {
  const box = document.getElementById('learning-output');
  if (!box) return;
  box.innerHTML = html;
  box.classList.add('has-content');
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showExplainMyCode() {
  renderLearningOutput(`<div class="learning-title">Explain my code</div>${explainCode(getEditorCode(), state.workspace?.languageId)}`);
}

function showMistakeDetective() {
  const res = state.lastResult || state.lastSubmit || state.lastRun;
  const advice = mistakeAdvice(res);
  const diagnostics = Array.isArray(res?.diagnostics) ? res.diagnostics : [];
  let html = `<div class="learning-title">Mistake Detective</div><div class="mistake-card"><strong>${esc(advice.title)}</strong><p>${esc(advice.body)}</p>`;
  if (advice.line) {
    const codeLine = getEditorCode().split('\n')[advice.line - 1] || '';
    html += `<div class="mistake-line"><span>line ${advice.line}</span><code>${esc(codeLine)}</code></div>`;
  }
  if (diagnostics.length) {
    html += `<div class="mistake-diagnostics">${diagnostics.slice(0, 4).map((d) => `<button class="diag-item" data-diag-line="${Number(d.line) || 1}" data-diag-column="${Number(d.column) || 1}"><span class="diag-loc">${Number(d.line) || 1}:${Number(d.column) || 1}</span><span class="diag-msg">${esc(d.message || '')}</span></button>`).join('')}</div>`;
  }
  html += `</div>`;
  if (res?.status === 'wrong_answer' && res.cases?.length) {
    const shown = res.cases.filter((c) => !c.hidden).slice(0, 3);
    if (shown.length) {
      html += `<div class="learning-sub">Public test comparison</div>${shown.map((c, i) => `<div class="case-row ${c.pass ? 'case-pass' : 'case-fail'}"><span class="case-mark">${c.pass ? '✓' : '✗'}</span><div class="case-body"><div class="line"><b>Test ${i + 1}</b></div><div class="line">in: <b>${esc(c.input || '(empty)')}</b></div><div class="line">expected: <b>${esc(c.expected)}</b></div><pre>${esc(c.actual || '(no output)')}</pre></div></div>`).join('')}`;
    }
  }
  renderLearningOutput(html);
  bindConsoleDiagnostics();
}

async function showPredictTool() {
  const box = document.getElementById('learning-output');
  if (!box) return;
  const stdin = document.getElementById('stdin')?.value || '';
  box.classList.add('has-content');
  box.innerHTML = `<div class="learning-title">Predict the output</div>
    <p class="small muted">Read the code in the editor, predict exactly what it prints${stdin ? ` for stdin <code class="mono">${esc(stdin)}</code>` : ' with empty stdin'}, then check your answer.</p>
    <textarea class="input predict-input" id="predict-answer" rows="4" placeholder="Type the exact output you expect…"></textarea>
    <div class="row mt-1"><button class="btn btn-primary btn-sm" id="predict-check">Check my prediction</button><span class="tiny muted" id="predict-status"></span></div>
    <div id="predict-result" class="mt-1"></div>`;
  document.getElementById('predict-check')?.addEventListener('click', async () => {
    const btn = document.getElementById('predict-check');
    if (btn) btn.disabled = true;
    const answer = document.getElementById('predict-answer')?.value || '';
    await saveAllDirty({ silent: true });
    try {
      const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/execute`, {
        method: 'POST', body: { fileId: state.activeFileId, input: stdin, files: executionSnapshot() },
      });
      const actual = String(res.stdout || '').replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
      const guess = answer.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').replace(/\n+$/, '');
      const ok = res.status === 'success' && guess === actual;
      const result = document.getElementById('predict-result');
      if (result) {
        result.innerHTML = `<div class="verdict ${ok ? 'verdict-pass' : 'verdict-fail'}">${ok ? 'Correct prediction!' : 'Not quite — compare below.'}</div>
          <div class="example-grid mt-1"><div class="example-cell"><span>Your prediction</span><pre>${esc(guess || '(empty)')}</pre></div><div class="example-cell"><span>Actual output</span><pre>${esc(actual || '(empty)')}</pre></div></div>
          ${res.status !== 'success' ? `<div class="console-note mt-1">The program did not run successfully: ${esc(res.stderr || res.status)}</div>` : ''}`;
      }
      const status = document.getElementById('predict-status');
      if (status) status.textContent = ok ? 'Matched the real execution output.' : 'Real execution output is shown — no guessing.';
    } catch (err) {
      toast(err.message, 'err');
    } finally { if (btn) btn.disabled = false; }
  });
}

function finalizeRun(run, payload = {}) {
  if (!run || run.finalized) return;
  run.finalized = true;
  run.terminal = true;
  run.accepting = false;
  clearInterval(run.timer);
  clearTimeout(run.reconnectTimer);
  try { run.es?.close(); } catch (_) {}
  if (state.execution === run) state.execution = null;
  setRunControls(false, false);

  const status = payload.status || run.status || 'error';
  const meta = RUN_STATUS[status] || RUN_STATUS.error;
  consoleSetStatus(status, meta.label);
  const duration = payload.durationMs;
  const exitCode = payload.exitCode;
  const parts = [];
  if (status === 'success') parts.push(`Process finished with exit code ${exitCode == null ? 0 : exitCode}`);
  else if (status === 'cancelled') parts.push('Process stopped by user');
  else if (status === 'time_limit_exceeded') parts.push('Time limit exceeded — the process was terminated');
  else if (status === 'output_limit_exceeded') parts.push('Stopped: output limit exceeded');
  else if (status === 'compile_error') parts.push('Compilation failed — the program was not run');
  else if (status === 'error') parts.push('Execution service error');
  else parts.push(`Process exited with code ${exitCode == null ? '?' : exitCode}`);
  if (duration != null) parts.push(`${duration} ms`);
  consoleSetExit(parts.join(' · '));
  const time = document.getElementById('console-time');
  if (time) time.textContent = duration != null ? `${duration} ms` : '';

  if (status === 'success' && !run.hadOutput) {
    consoleAppendSystem('Program finished with no output.', 'muted');
  }
  // Keep the learning tools (Mistake Detective / Explain) fed with the real
  // result of this run, not with a stale previous submission.
  const summary = {
    status,
    exitCode,
    durationMs: duration,
    stdout: run.stdoutText || '',
    stderr: run.stderrText || '',
    diagnostics: run.diagnostics || [],
    cases: [],
    executionMode: 'local',
    interactive: true,
  };
  state.lastRun = summary;
  state.lastResult = summary;
  if (status === 'success') toast(`Run finished with exit code ${exitCode == null ? 0 : exitCode}.`);
  else if (status === 'compile_error') toast('Compilation error.', 'err');
  else if (status === 'time_limit_exceeded') toast('Time limit exceeded.', 'err');
  else if (status === 'output_limit_exceeded') toast('Output limit exceeded.', 'err');
  else if (status === 'cancelled') toast('Run stopped.');
  else if (status === 'error') toast('Execution service error.', 'err');
  else toast(`Program exited with code ${exitCode == null ? '?' : exitCode}.`, 'err');
}

function handleExecutionEvent(run, type, payload) {
  if (!run || run.finalized) return;
  switch (type) {
    case 'queued':
      run.status = 'queued';
      consoleSetStatus('queued', 'Queued');
      consoleAppendSystem('Waiting for an execution slot…', 'muted');
      break;
    case 'phase':
      if (payload.phase === 'compiling') {
        run.status = 'compiling';
        consoleSetStatus('compiling', 'Compiling');
        consoleAppendSystem('Compiling the current editor snapshot…', 'muted');
      } else if (payload.phase === 'cancelling') {
        consoleSetStatus('stopping', 'Stopping');
      } else if (payload.phase === 'timing_out') {
        consoleSetStatus('stopping', 'Time limit reached — stopping');
      }
      break;
    case 'compile_output':
      if (payload.text) {
        consoleAppendText(payload.text, payload.stream === 'stderr' ? 'err' : 'compile');
        if (!/\n$/.test(payload.text)) consoleAppendText('\n', payload.stream === 'stderr' ? 'err' : 'compile');
      }
      break;
    case 'compiled':
      consoleAppendSystem(`Compiled in ${payload.durationMs || 0} ms.`, 'ok');
      break;
    case 'compile_error': {
      run.status = 'compile_error';
      consoleSetStatus('compile_error', 'Compilation error');
      run.stderrText = (run.stderrText || '') + (payload.stderr || '');
      run.diagnostics = Array.isArray(payload.diagnostics) ? payload.diagnostics : [];
      if (payload.stderr) consoleAppendText(payload.stderr, 'err');
      if (run.diagnostics.length) {
        consoleAppendHtml(diagnosticBlock(run.diagnostics));
        applyEditorDiagnostics(run.diagnostics);
      }
      finalizeRun(run, payload);
      break;
    }
    case 'started':
      run.startedAt = Date.now();
      run.accepting = true;
      run.status = 'running';
      consoleSetStatus('running', 'Running');
      setRunControls(true, true);
      consoleAppendSystem(`Program started${payload.pid ? ` (PID ${payload.pid})` : ''}.`, 'muted');
      run.timer = setInterval(() => {
        if (!run.startedAt || run.terminal) return;
        const el = document.getElementById('console-time');
        if (el) el.textContent = `${((Date.now() - run.startedAt) / 1000).toFixed(1)} s`;
      }, 100);
      run.timer.unref?.();
      break;
    case 'stdout':
      if (payload.text) {
        run.hadOutput = true;
        run.stdoutText = (run.stdoutText || '') + payload.text;
        consoleAppendText(payload.text, 'out');
        if (!run.terminal) consoleSetStatus('running', 'Running');
      }
      break;
    case 'stderr':
      if (payload.text) {
        run.hadOutput = true;
        run.stderrText = (run.stderrText || '') + payload.text;
        consoleAppendText(payload.text, 'err');
      }
      break;
    case 'input':
      consoleAppendInput(payload.text);
      break;
    case 'eof':
      run.accepting = false;
      setRunControls(true, false);
      consoleAppendSystem('Sent EOF — standard input is now closed.', 'muted');
      break;
    case 'awaiting_input':
      run.status = 'waiting';
      consoleSetStatus('waiting', 'Waiting for input');
      consoleAppendSystem(payload.prompt ? `Program prompt: ${payload.prompt}` : 'The program is waiting for input.', 'prompt');
      focusConsoleInput();
      break;
    case 'idle':
      if (!run.terminal && run.accepting) consoleSetStatus('running', 'Running');
      break;
    case 'error':
      run.status = 'error';
      consoleSetStatus('error', 'Execution error');
      consoleAppendText(payload.message || 'Execution service error.', 'err');
      break;
    case 'exit':
      run.status = payload.status || 'error';
      finalizeRun(run, payload);
      break;
    case 'end':
      finalizeRun(run, payload);
      break;
    default:
      break;
  }
}

function attachExecution(created) {
  const run = {
    sessionId: created.sessionId,
    es: null,
    terminal: false,
    finalized: false,
    openedOnce: false,
    startedAt: 0,
    timer: null,
    reconnectTimer: null,
    status: 'queued',
    accepting: false,
    hadOutput: false,
  };
  state.execution = run;
  run.es = new EventSource(created.streamUrl);
  run.es.onopen = () => {
    clearTimeout(run.reconnectTimer);
    if (run.openedOnce && !run.terminal) {
      // The server replays the complete session from the beginning after a
      // reconnect. Clear the local view so output is not duplicated.
      consoleReset({ note: 'Reconnected — replaying this run from the start.' });
    }
    run.openedOnce = true;
  };
  const eventTypes = [
    'queued', 'phase', 'compile_output', 'compiled', 'compile_error', 'started',
    'stdout', 'stderr', 'input', 'eof', 'awaiting_input', 'idle', 'error', 'exit', 'end',
  ];
  for (const type of eventTypes) {
    run.es.addEventListener(type, (event) => {
      let data = {};
      try { data = JSON.parse(event.data || '{}'); } catch (_) { data = {}; }
      handleExecutionEvent(run, type, data);
    });
  }
  run.es.onerror = () => {
    if (run.terminal || run.finalized) return;
    consoleSetStatus('queued', 'Reconnecting');
    consoleAppendSystem('Output stream disconnected — reconnecting…', 'warn');
    clearTimeout(run.reconnectTimer);
    run.reconnectTimer = setTimeout(() => {
      if (run.terminal || run.finalized) return;
      try { run.es.close(); } catch (_) {}
      consoleAppendSystem('Could not reconnect to the execution stream. Stop the run and try again.', 'err');
      finalizeRun(run, { status: 'error', exitCode: null, durationMs: null });
    }, 15000);
  };
}

async function runCode(q) {
  if (state.execution) {
    toast('A run is already in progress. Stop it before starting another.', 'err');
    return;
  }
  clearEditorDiagnostics();
  consoleReset({ note: `Preparing ${activeFile()?.path || 'project'}…` });
  consoleSetStatus('compiling', 'Preparing');
  setRunControls(true, false);
  const saved = await saveAllDirty({ silent: true });
  if (!saved) {
    consoleAppendSystem('Could not save the project; Run will use the current editor snapshot. Fix the save error before relying on autosave.', 'warn');
    toast('Save failed — running the current editor snapshot.', 'err');
  }
  try {
    const stdin = document.getElementById('stdin')?.value || '';
    const created = await api('/execute/sessions', {
      method: 'POST',
      body: {
        workspaceId: state.workspace.id,
        fileId: state.activeFileId,
        input: stdin,
        files: executionSnapshot(),
      },
    });
    attachExecution(created);
  } catch (err) {
    consoleSetStatus('error', 'Could not start');
    consoleAppendText(`${err.message}\n`, 'err');
    consoleSetExit('The run did not start');
    setRunControls(false, false);
    toast(err.message, 'err');
  }
}

async function sendConsoleInput({ eof = false, withoutNewline = false } = {}) {
  const run = state.execution;
  if (!run || run.terminal || run.finalized) {
    toast('There is no running program to receive input.', 'err');
    return;
  }
  const input = document.getElementById('console-input');
  if (eof) {
    try {
      await api(`/execute/sessions/${encodeURIComponent(run.sessionId)}/eof`, { method: 'POST' });
    } catch (err) {
      consoleAppendSystem(`Could not send EOF: ${err.message}`, 'err');
    }
    return;
  }
  if (!input) return;
  const value = input.value;
  if (!value && !withoutNewline) { input.focus(); return; }
  const data = withoutNewline ? value : `${value}\n`;
  input.value = '';
  try {
    await api(`/execute/sessions/${encodeURIComponent(run.sessionId)}/input`, {
      method: 'POST', body: { data },
    });
  } catch (err) {
    consoleAppendSystem(`Input was not delivered: ${err.message}`, 'err');
    toast(err.message, 'err');
  }
  input.focus({ preventScroll: true });
}

async function cancelRun() {
  const run = state.execution;
  if (!run) return;
  consoleSetStatus('stopping', 'Stopping');
  setRunControls(true, false);
  try {
    await api(`/execute/sessions/${encodeURIComponent(run.sessionId)}/cancel`, { method: 'POST' });
  } catch (err) {
    consoleAppendSystem(`Stop request failed: ${err.message}`, 'err');
    finalizeRun(run, { status: 'error', exitCode: null, durationMs: null });
  }
}

function bindConsoleControls() {
  document.getElementById('stop-btn')?.addEventListener('click', cancelRun);
  document.getElementById('console-clear-btn')?.addEventListener('click', () => {
    const running = Boolean(state.execution && !state.execution.terminal);
    consoleReset({ note: running ? 'Console cleared — the program is still running.' : 'Console cleared.' });
    if (running) {
      consoleSetStatus(state.execution.status === 'waiting' ? 'waiting' : 'running', state.execution.status === 'waiting' ? 'Waiting for input' : 'Running');
      consoleSetExit('Program is still running');
    }
  });
  document.getElementById('console-input-form')?.addEventListener('submit', (event) => {
    event.preventDefault();
    sendConsoleInput();
  });
  document.getElementById('console-input')?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      sendConsoleInput({ withoutNewline: true });
    }
  });
  document.getElementById('console-eof-btn')?.addEventListener('click', () => sendConsoleInput({ eof: true }));
}

async function submitCode(q) {
  if (state.execution) {
    toast('Stop the current run before submitting.', 'err');
    return;
  }
  const btn = document.getElementById('submit-btn');
  if (btn) btn.disabled = true;
  clearEditorDiagnostics();
  consoleWrite(`<div class="console-note">Running all public and hidden tests…</div>`);
  const saved = await saveAllDirty({ silent: true });
  if (!saved) {
    consoleWrite(`<div class="console-note">Could not save the project, so Submit will grade the current editor snapshot. Fix the save error before relying on autosave.</div>`);
    toast('Save failed — grading the current editor snapshot.', 'err');
  }
  try {
    const res = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}/submit`, {
      method: 'POST', body: { fileId: state.activeFileId, files: executionSnapshot() },
    });
    state.lastSubmit = res;
    state.lastResult = res;
    const pass = res.status === 'accepted';
    const meta = submissionStatusMeta(res.status);
    const mark = pass ? '✓ ' : '✗ ';
    const diagnostics = Array.isArray(res.diagnostics) ? res.diagnostics : [];
    let html = `<div class="verdict ${pass ? 'verdict-pass' : 'verdict-fail'}">${mark}${esc(meta.label)} · ${res.passed}/${res.total} tests passed${res.durationMs != null ? ` · ${res.durationMs} ms` : ''}</div>`;
    if (res.summary) html += `<div class="console-note">${esc(res.summary)}</div>`;
    if (res.coverage) {
      html += `<div class="eval-coverage"><span>Visible: <b>${res.coverage.publicPassed}/${res.coverage.publicTotal}</b></span><span>Hidden: <b>${res.coverage.hiddenPassed}/${res.coverage.hiddenTotal}</b></span>${res.coverage.sampleOnly ? '<span class="eval-warn">sample-only</span>' : ''}</div>`;
    }
    if (res.coverage?.sampleOnly) {
      html += `<div class="requirement-box req-fail mt-2"><strong>Visible tests pass, hidden tests fail</strong><div class="small">Your program matches the visible examples but not every hidden case. It may be specialized to the sample inputs. Check the general rule for different, zero, negative and boundary values.</div></div>`;
    }
    if (diagnostics.length) html += diagnosticBlock(diagnostics);
    if (res.requirementErrors?.length) {
      html += `<div class="requirement-box req-fail mt-2"><strong>Requirement not met</strong><ul>${res.requirementErrors.map((e) => `<li>${esc(e.message || e.label || e.rule)}</li>`).join('')}</ul><div class="small">All tests may have passed, but this question explicitly requires the construct above. Rewrite the solution to satisfy it.</div></div>`;
    }
    if (res.stderr) html += `<pre class="console-block console-err mt-2">${esc(res.stderr)}</pre>`;
    if (diagnostics.length) applyEditorDiagnostics(diagnostics);
    else clearEditorDiagnostics();
    if (res.executionMode === 'remote-paiza') html += `<div class="console-note">C/C++ tests used the bounded remote fallback; source and test input were sent to Paiza.</div>`;
    if (res.cases?.length) {
      html += `<div class="mt-2">${res.cases.map((item, index) => `<div class="case-row ${item.pass ? 'case-pass' : 'case-fail'}">
        <span class="case-mark">${item.pass ? '✓' : '✗'}</span>
        <div class="case-body"><div class="line"><b>Test ${index + 1}</b>${item.hidden ? '<span class="badge badge-neutral">hidden</span>' : ''}${item.timedOut ? '<span class="badge badge-l3">timeout</span>' : item.memoryExceeded ? '<span class="badge badge-l3">memory limit</span>' : item.outputLimit ? '<span class="badge badge-l3">output limit</span>' : item.runtimeError ? '<span class="badge badge-l3">runtime error</span>' : ''}</div>
          ${item.hidden ? `<div class="line muted">Hidden test result is masked.</div>` : `<div class="line">in: <b>${esc(item.input || '(empty)')}</b></div><div class="line">expected: <b>${esc(item.expected)}</b></div><pre>${esc(item.actual || '(no output)')}</pre>`}
        </div></div>`).join('')}</div>`;
    }
    consoleWrite(html);
    const time = document.getElementById('console-time');
    if (time) time.textContent = res.durationMs != null ? `${res.durationMs} ms` : '';
    const badge = document.getElementById('progress-badge');
    if (badge && pass) badge.outerHTML = '<span class="badge badge-green" id="progress-badge">completed</span>';
    toast(pass ? 'Accepted — all tests passed.' : `${meta.label}: ${res.passed}/${res.total} tests passed.`, pass ? 'ok' : 'err');
  } catch (err) {
    consoleWrite(`<div class="verdict verdict-fail">${esc(err.message)}</div>`);
    toast(err.message, 'err');
  } finally { if (btn) btn.disabled = false; }
}

async function revealSolution(q) {
  if (!confirm('Reveal the reference solution? This is recorded in your progress as “solution seen”.')) return;
  try {
    const sol = await api(`/solution/${encodeURIComponent(q.id)}`);
    const slot = document.getElementById('solution-slot');
    if (!slot) return;
    const primary = sol.primary || {
      label: 'Reference solution', code: sol.code, explanationEn: sol.explanationEn,
      explanationHi: sol.explanationHi, source: 'canonical', verified: false,
    };
    const curriculum = sol.curriculum || {};
    const alternatives = Array.isArray(sol.alternatives) ? sol.alternatives : [];
    const badge = primary.source === 'variant'
      ? '<span class="solution-badge">Recommended for your level</span>'
      : '<span class="solution-badge subtle">Canonical reference</span>';
    const noteClass = curriculum.aligned ? 'ok' : 'warn';
    const alternativesHtml = alternatives.length
      ? `<div class="solution-alts"><div class="solution-alts-title">Other correct approaches</div>${alternatives.map((alt) => {
        const required = (alt.requiredTopics || []).map((r) => r.topic || r.label).filter(Boolean);
        const locked = !alt.available;
        const lockText = locked
          ? `<span class="solution-lock">Advanced — uses ${required.length ? esc(required.join(', ')) : 'later concepts'}</span>`
          : '<span class="solution-badge subtle">Available now</span>';
        return `<details class="solution-alt"${locked ? ' data-advanced="1"' : ''}>
          <summary><span>${esc(alt.label)}</span>${lockText}</summary>
          ${locked ? `<div class="solution-locked-note">This approach uses concepts introduced later in the track${required.length ? ` (${esc(required.join(', '))})` : ''}. It is shown as an advanced preview; the recommended answer above is the one that matches your current topic.</div>` : ''}
          <pre class="code-block">${esc(alt.code)}</pre>
          <div class="explain"><b>English</b>${esc(alt.explanationEn || '—')}</div>
          ${alt.explanationHi ? `<div class="explain"><b>Hindi</b>${esc(alt.explanationHi)}</div>` : ''}
        </details>`;
      }).join('')}</div>`
      : '';
    slot.innerHTML = `<div class="solution-box">
      <div class="solution-head"><h3>Reference solution</h3>${badge}</div>
      <div class="solution-curriculum ${noteClass}"><strong>Curriculum note</strong><p>${esc(curriculum.note || '')}</p></div>
      <div class="solution-variant-label">${esc(primary.label)}</div>
      <pre class="code-block">${esc(primary.code)}</pre>
      <div class="explain"><b>English</b>${esc(primary.explanationEn || '—')}</div>
      ${primary.explanationHi ? `<div class="explain"><b>Hindi</b>${esc(primary.explanationHi)}</div>` : ''}
      ${alternativesHtml}
    </div>`;
    toast('Reference solution revealed.');
  } catch (err) { toast(err.message, 'err'); }
}

async function askAi(q) {
  const input = document.getElementById('ai-input');
  const text = input?.value.trim();
  if (!text) return;
  const log = document.getElementById('ai-log');
  const userMsg = document.createElement('div');
  userMsg.className = 'ai-msg ai-user';
  userMsg.textContent = text;
  log.appendChild(userMsg);
  input.value = '';
  const pending = document.createElement('div');
  pending.className = 'ai-msg ai-bot';
  pending.textContent = 'Thinking…';
  log.appendChild(pending);
  state.aiMessages.push({ role: 'user', content: text });
  try {
    const res = await api('/ai/help', { method: 'POST', body: {
      questionId: q.id, messages: state.aiMessages, userCode: getEditorCode(),
      uiLang: 'en',
    } });
    pending.textContent = res.reply || 'No response.';
    state.aiMessages.push({ role: 'assistant', content: res.reply || '' });
    const mode = document.getElementById('ai-mode');
    if (mode) mode.textContent = res.mode === 'offline' ? 'Offline guidance (no AI key configured on the server).' : 'AI tutor response.';
  } catch (err) {
    pending.textContent = `The tutor is unavailable right now: ${err.message}`;
  }
  log.scrollTop = log.scrollHeight;
}

async function questionView(questionId, token) {
  if (!requireAuth()) return;
  title('Question');
  const q = await api(`/questions/${encodeURIComponent(questionId)}`);
  if (token !== state.routeToken) return;
  title(q.title);
  await refreshBookmarks().catch(() => {});
  if (token !== state.routeToken) return;
  const wsData = await api(`/workspaces/question/${encodeURIComponent(questionId)}`);
  if (token !== state.routeToken) return;
  const workspace = wsData.workspace;
  if (!workspace || !workspace.files?.length) throw new Error('The project workspace could not be opened.');
  state.workspace = workspace;
  state.workspaceFiles = workspace.files;
  state.activeFileId = workspace.entryFileId || workspace.files[0].id;
  state.openFileIds = [state.activeFileId];
  state.fileModels = new Map();
  state.fileDirty = new Set();
  state.fileSaveChains = new Map();
  state.fileViewStates = new Map();
  state.lastRun = null;
  state.lastSubmit = null;
  state.lastResult = null;
  state.aiMessages = [];
  const isBookmarked = state.bookmarks.has(q.id);
  const langName = q.language?.name || LANG_NAMES[q.language?.id] || 'Code';
  const examples = q.examples || [];
  const hints = q.hints || [];
  const publicTests = q.publicTests || [];
  const progress = q.progress || null;

  app.innerHTML = `<div class="view view-wide ide-view">
    <div class="q-head">
      <div class="crumb"><a href="/" data-link>Home</a><span>/</span><a href="/l/${esc(q.language?.id || '')}" data-link>${esc(langName)}</a><span>/</span><a href="/t/${encodeURIComponent(q.topicId)}" data-link>${esc(q.topicName || 'Topic')}</a><span>/</span><span>${esc(q.title)}</span></div>
      <div class="q-title-row mt-2">
        <div><h1>${esc(q.title)}</h1>
          <div class="q-meta">${levelBadge(q.level)}<span class="badge badge-neutral">${esc(langName)}</span>${q.verified ? '<span class="badge badge-green">✓ verified</span>' : '<span class="badge badge-l2">unverified</span>'}<span class="badge badge-neutral">${esc(q.type || 'coding')}</span><span id="progress-badge" class="badge ${progress?.status === 'completed' ? 'badge-green' : 'badge-l2'}">${esc(progress?.status || 'not started')}</span></div>
        </div>
        <button class="btn btn-ghost" id="bookmark-btn" title="Toggle bookmark">${isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}</button>
      </div>
    </div>
    <div class="ide-shell">
      <aside class="ide-left">
        <section class="q-card ide-explorer">
          <div class="q-card-head"><div class="row"><span class="explorer-icon">▤</span><h2>Explorer</h2></div><div class="row"><button class="icon-btn" id="new-file-btn" title="New file (Ctrl+Alt+N)" aria-label="New file">+</button><button class="icon-btn" id="refresh-files-btn" title="Refresh files" aria-label="Refresh files">⟳</button></div></div>
          <div class="project-row"><span class="project-dot"></span><span id="project-name">${esc(workspace.name || 'Project')}</span><span class="tiny muted">${workspace.files.length} file${workspace.files.length === 1 ? '' : 's'}</span></div>
          <div class="file-tree" id="file-tree"></div>
          <div class="ide-explorer-foot"><span class="tiny muted">Saved automatically</span><button class="btn btn-ghost btn-sm" id="save-btn" title="Save (Ctrl+S)">Save</button></div>
        </section>
        <section class="q-card q-problem-card">
          <div class="q-card-head"><h2>Problem</h2><span class="tiny muted">${esc(q.topicName || '')}</span></div>
          <div class="q-card-body">
            <div class="prose">${esc(q.statement)}</div>
            ${q.objective ? `<div class="info-box mt-2"><strong>Objective:</strong> ${esc(q.objective)}</div>` : ''}
            ${q.concept ? `<div class="mt-1 muted small"><strong style="color:#cbd5e1">Concept:</strong> ${esc(q.concept)}</div>` : ''}
            <div class="example-grid mt-2">
              <div class="example-cell"><span>Input format</span><pre>${esc(q.inputFormat || '—')}</pre></div>
              <div class="example-cell"><span>Output format</span><pre>${esc(q.outputFormat || '—')}</pre></div>
            </div>
            ${q.constraints ? `<div class="tiny muted mt-2"><strong style="color:#cbd5e1">Constraints:</strong> ${esc(q.constraints)}</div>` : ''}
            ${q.complexity ? `<div class="tiny muted mt-1"><strong style="color:#cbd5e1">Complexity:</strong> ${esc(q.complexity)}</div>` : ''}
            ${q.requirements?.length ? `<div class="requirement-box mt-2"><strong>Required:</strong> ${q.requirements.map((r) => esc(r)).join(' · ')}</div>` : ''}
            ${examples.length ? `<div class="learning-sub mt-2">Examples</div>${examples.map((example, index) => `<div class="example compact"><div class="example-top">Example ${index + 1}</div><div class="example-grid"><div class="example-cell"><span>Input</span><pre>${esc(example.input || '(none)')}</pre></div><div class="example-cell"><span>Output</span><pre>${esc(example.output)}</pre></div></div>${example.explanation ? `<div class="example-note">${esc(example.explanation)}</div>` : ''}</div>`).join('')}` : ''}
            ${publicTests.length ? `<details class="problem-details mt-2"><summary>Public tests (${publicTests.length})</summary>${publicTests.map((test, index) => `<div class="test-line"><span class="k">Test ${index + 1}</span><span class="v">in: ${esc(test.input || '(empty)')}\nout: ${esc(test.expected_output)}</span></div>`).join('')}<div class="tiny muted mt-2">Hidden tests are evaluated on the server and never sent to the browser.</div></details>` : ''}
            <details class="problem-details mt-2"><summary>Hints (${hints.length})</summary><div class="hint-list" id="hint-list"></div><button class="btn btn-ghost btn-sm mt-2" id="hint-btn" ${hints.length ? '' : 'disabled'}>${hints.length ? 'Reveal hint 1' : 'No hints available'}</button></details>
            <details class="problem-details mt-2"><summary>AI Logic Coach</summary><div class="ai-box"><div class="tiny muted">Ask about the problem, your compiler error, or a failing test. The tutor uses the real execution output when available.</div><div class="ai-log" id="ai-log"></div><form class="ai-form" id="ai-form"><input class="input" id="ai-input" placeholder="Ask for a hint…" autocomplete="off"><button class="btn btn-soft btn-sm" type="submit">Ask</button></form><div class="tiny muted" id="ai-mode"></div></div></details>
          </div>
        </section>
      </aside>
      <section class="ide-right">
        <div class="editor-card ide-editor-card">
          <div class="editor-toolbar">
            <span class="active-file" id="active-file-label"></span>
            <span class="autosave" id="autosave">Workspace ready</span>
            <span class="lang-service" id="lang-service" title="Checking language service…">checking…</span>
            <div class="toolbar-actions">
              <button class="btn btn-ghost btn-sm" id="shortcuts-btn" title="Keyboard shortcuts" aria-haspopup="dialog">Keys</button>
              <button class="btn btn-ghost btn-sm" id="format-btn" title="Format active file (Shift+Alt+F)">Format</button>
              <button class="btn btn-ghost btn-sm" id="reset-btn" title="Reset active file to starter code">Reset</button>
              <button class="btn btn-soft btn-sm" id="run-btn" title="Run (Ctrl+Enter)">Run ▷</button>
              <button class="btn btn-primary btn-sm" id="submit-btn" title="Submit (Ctrl+Shift+Enter)">Submit ✓</button>
            </div>
          </div>
          <div class="tabbar" id="tabbar" role="tablist" aria-label="Open files"></div>
          <div class="editor-breadcrumb mono" id="editor-breadcrumb"></div>
          <div class="editor-host" id="editor-host"></div>
          <div class="stdin-row"><label for="stdin">Preload stdin</label><input id="stdin" placeholder="Optional input sent when the program starts" autocomplete="off"><span class="tiny muted">You can also type live input in the console while the program runs.</span></div>
          <div class="console" id="console-panel">
            <div class="console-head">
              <div class="console-title"><span class="console-led" id="console-led"></span><span>Output</span><span id="console-status" class="console-status">Idle</span></div>
              <div class="console-actions">
                <span id="console-time" class="console-time"></span>
                <button class="console-mini" type="button" id="console-clear-btn" title="Clear the output panel">Clear</button>
                <button class="console-stop" type="button" id="stop-btn" title="Stop the running program" disabled>■ Stop</button>
              </div>
            </div>
            <div class="console-body" id="console" role="log" aria-live="polite" aria-label="Program output and diagnostics"><div class="console-note">Run your code to see the real compiler and program output here.</div></div>
            <form class="console-input-row" id="console-input-form">
              <span class="console-caret" aria-hidden="true">›</span>
              <input id="console-input" class="console-input" type="text" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Start a run to enter program input" aria-label="Program standard input" disabled>
              <button class="console-send" type="submit" id="console-send-btn" disabled>Send ↵</button>
              <button class="console-mini" type="button" id="console-eof-btn" title="Close standard input (EOF)" disabled>EOF</button>
            </form>
            <div class="console-foot"><span id="console-exit">Not running</span><span id="console-hint">Enter sends a line · Ctrl+Enter sends without a newline</span></div>
          </div>
        </div>
        <div class="learning-tools panel">
          <div class="between"><div><h2>Learning tools</h2><p class="panel-sub">Use real execution output, not guesses.</p></div><span class="badge badge-blue">offline + server-verified</span></div>
          <div class="learning-actions">
            <button class="btn btn-ghost btn-sm" id="explain-code-btn">Explain my code</button>
            <button class="btn btn-ghost btn-sm" id="mistake-btn">Mistake Detective</button>
            <button class="btn btn-ghost btn-sm" id="predict-btn">Predict the output</button>
            <a class="btn btn-ghost btn-sm" href="/compare" data-link>Compare languages</a>
          </div>
          <div class="learning-output" id="learning-output"><div class="empty small">Choose a tool after writing or running some code.</div></div>
        </div>
        <div id="solution-slot" class="mt-2">
          <button class="btn btn-ghost btn-block" id="solution-btn">Reveal reference solution</button>
          <div class="tiny muted center mt-1">Revealing marks this question as “solution seen”. Try the hints first.</div>
        </div>
      </section>
    </div>
  </div>`;

  await mountWorkspaceEditor(q, workspace);
  bindQuestion(q);
}

function bindQuestion(q) {
  bindConsoleDiagnostics();
  bindConsoleControls();
  renderFileTree();
  renderTabs();
  updateIdeHeader();

  const hintBtn = document.getElementById('hint-btn');
  let hintIndex = 0;
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      if (hintIndex >= (q.hints || []).length) return;
      const hint = q.hints[hintIndex];
      const list = document.getElementById('hint-list');
      const div = document.createElement('div');
      div.className = 'hint';
      div.innerHTML = `<strong>Hint ${hintIndex + 1}</strong>${esc(hint.text)}`;
      list.appendChild(div);
      hintIndex += 1;
      document.getElementById('hint-count')?.remove();
      hintBtn.textContent = hintIndex < q.hints.length ? `Reveal hint ${hintIndex + 1}` : 'All hints revealed';
      hintBtn.disabled = hintIndex >= q.hints.length;
    });
  }

  const bookmarkBtn = document.getElementById('bookmark-btn');
  if (bookmarkBtn) bookmarkBtn.addEventListener('click', async () => {
    const active = state.bookmarks.has(q.id);
    try {
      if (active) { await api(`/bookmarks/${encodeURIComponent(q.id)}`, { method: 'DELETE' }); state.bookmarks.delete(q.id); }
      else { await api(`/bookmarks/${encodeURIComponent(q.id)}`, { method: 'POST' }); state.bookmarks.add(q.id); }
      bookmarkBtn.textContent = state.bookmarks.has(q.id) ? '★ Bookmarked' : '☆ Bookmark';
      toast(state.bookmarks.has(q.id) ? 'Bookmarked.' : 'Bookmark removed.');
    } catch (err) { toast(err.message, 'err'); }
  });

  document.getElementById('reset-btn')?.addEventListener('click', () => {
    const file = activeFile();
    if (!file) return;
    if (!confirm(`Reset ${file.path} to its starter code? Your current content in this file will be replaced.`)) return;
    const starter = starterForFile(q, file);
    setEditorCode(starter);
    saveFile(file.id, { silent: true });
    toast('File reset to starter code.');
  });

  document.getElementById('run-btn')?.addEventListener('click', () => runCode(q));
  document.getElementById('submit-btn')?.addEventListener('click', () => submitCode(q));
  document.getElementById('save-btn')?.addEventListener('click', () => saveFile(state.activeFileId, { silent: false }));
  document.getElementById('shortcuts-btn')?.addEventListener('click', showShortcuts);
  document.getElementById('format-btn')?.addEventListener('click', formatActiveFile);
  document.getElementById('solution-btn')?.addEventListener('click', () => revealSolution(q));
  document.getElementById('new-file-btn')?.addEventListener('click', () => createFile(q));
  document.getElementById('tab-new')?.addEventListener('click', () => createFile(q));
  document.getElementById('refresh-files-btn')?.addEventListener('click', async () => {
    try {
      const data = await api(`/workspaces/${encodeURIComponent(state.workspace.id)}`);
      state.workspace = data.workspace;
      state.workspaceFiles = data.workspace.files;
      renderFileTree();
      renderTabs();
      updateIdeHeader();
      toast('File list refreshed.');
    } catch (err) { toast(err.message, 'err'); }
  });
  document.getElementById('explain-code-btn')?.addEventListener('click', showExplainMyCode);
  document.getElementById('mistake-btn')?.addEventListener('click', showMistakeDetective);
  document.getElementById('predict-btn')?.addEventListener('click', showPredictTool);

  const aiForm = document.getElementById('ai-form');
  aiForm?.addEventListener('submit', (event) => { event.preventDefault(); askAi(q); });

  const tree = document.getElementById('file-tree');
  tree?.addEventListener('click', async (event) => {
    const action = event.target.closest('[data-file-action]');
    if (action) {
      event.stopPropagation();
      const fileId = action.dataset.fileId;
      if (action.dataset.fileAction === 'rename') await renameFile(fileId);
      else if (action.dataset.fileAction === 'delete') await deleteFile(fileId);
      else if (action.dataset.fileAction === 'entry') await setEntryFile(fileId);
      return;
    }
    const row = event.target.closest('[data-file-id]');
    if (row) await openFile(row.dataset.fileId, { focus: true });
  });
  tree?.addEventListener('keydown', async (event) => {
    const row = event.target.closest('[data-file-id]');
    if (row && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      await openFile(row.dataset.fileId, { focus: true });
    }
  });

  const tabbar = document.getElementById('tabbar');
  tabbar?.addEventListener('click', async (event) => {
    const close = event.target.closest('[data-tab-close]');
    if (close) {
      event.stopPropagation();
      const fileId = close.dataset.tabClose;
      const file = state.workspaceFiles.find((f) => f.id === fileId);
      if (state.fileDirty.has(fileId) && !confirm(`${file?.path || 'This file'} has unsaved changes. Close the tab and discard them?`)) return;
      state.fileDirty.delete(fileId);
      state.openFileIds = state.openFileIds.filter((id) => id !== fileId);
      if (state.activeFileId === fileId) {
        const next = state.openFileIds[0] || state.workspace.entryFileId || state.workspaceFiles[0]?.id;
        state.activeFileId = null;
        await openFile(next, { focus: true });
      } else { renderTabs(); }
      return;
    }
    const tab = event.target.closest('[data-tab-id]');
    if (tab) await openFile(tab.dataset.tabId, { focus: true });
  });
  tabbar?.addEventListener('keydown', async (event) => {
    const tab = event.target.closest('[data-tab-id]');
    if (tab && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      await openFile(tab.dataset.tabId, { focus: true });
    }
  });

  if (!state.unloadBound) {
    state.unloadBound = true;
    window.addEventListener('beforeunload', (event) => {
      if (state.execution?.sessionId && !state.execution.terminal) {
        try {
          fetch(`/api/execute/sessions/${encodeURIComponent(state.execution.sessionId)}/cancel`, {
            method: 'POST', credentials: 'same-origin', keepalive: true,
          }).catch(() => {});
        } catch (_) {}
      }
      if (state.fileDirty.size) {
        event.preventDefault();
        event.returnValue = 'You have unsaved changes. Save before leaving?';
        return event.returnValue;
      }
    });
  }

  document.addEventListener('keydown', questionKeys);
  const previousCleanup = state.keyCleanup;
  if (previousCleanup) document.removeEventListener('keydown', previousCleanup);
  state.keyCleanup = questionKeys;

  function questionKeys(event) {
    if (!state.editorQuestion || state.editorQuestion !== q.id) return;
    // Monaco handles its own commands and marks the event handled; do not run twice.
    if (event.defaultPrevented) return;
    const mod = event.ctrlKey || event.metaKey;
    if (mod && event.key.toLowerCase() === 's') {
      event.preventDefault();
      saveFile(state.activeFileId, { silent: false });
    } else if (mod && event.altKey && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      createFile(q);
    } else if (mod && event.shiftKey && event.key === 'Enter') {
      event.preventDefault();
      submitCode(q);
    } else if (mod && event.key === 'Enter') {
      event.preventDefault();
      runCode(q);
    } else if (event.shiftKey && event.altKey && event.key.toLowerCase() === 'f') {
      event.preventDefault();
      formatActiveFile();
    }
  }
}

/** Legacy helper kept for other callers; workspace saving is authoritative. */
async function saveDraft(silent = true) {
  return saveAllDirty({ silent });
}

/* ---------------- quiz game ---------------- */
const QUIZ_MODE_INFO = {
  practice: {
    label: 'Practice',
    hint: 'Check each answer as you go. Hints and explanations appear immediately, and your final score is still saved.',
  },
  test: {
    label: 'Test',
    hint: 'Answers and explanations stay hidden until you submit. You can mark questions and review them before submitting.',
  },
};

const QUIZ_FOCUS = [
  { id: '', label: 'All question types' },
  { id: 'predict_output', label: 'Predict the Output' },
  { id: 'find_bug', label: 'Find the Bug' },
  { id: 'choose_logic', label: 'Choose the Correct Logic' },
  { id: 'complete_code', label: 'Complete the Code' },
  { id: 'arrange_steps', label: 'Arrange the Steps' },
  { id: 'mcq', label: 'Concept Check' },
  { id: 'dry_run', label: 'Dry Run' },
  { id: 'edge_case', label: 'Edge Case' },
  { id: 'algorithm_design', label: 'Algorithm Design' },
  { id: 'spot_mistake', label: 'Spot the Logical Mistake' },
];

const QUIZ_TYPE_LABELS = Object.fromEntries(QUIZ_FOCUS.filter((item) => item.id).map((item) => [item.id, item.label]));
const QUIZ_LEGACY_FOCUS = { quick: 'mcq', predict: 'predict_output', bug: 'find_bug', timed: '' };

const CODE_KEYWORDS = {
  java: new Set(('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while var record sealed permits').split(' ')),
  python: new Set(('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case').split(' ')),
  c: new Set(('auto break case char const continue default do double else enum extern float for goto if inline int long register restrict return short signed sizeof static struct switch typedef union unsigned void volatile while _Bool').split(' ')),
  cpp: new Set(('alignas alignof and and_eq asm auto bitand bitor bool break case catch char char16_t char32_t class compl const constexpr const_cast continue decltype default delete do double dynamic_cast else enum explicit export extern false float for friend goto if inline int long mutable namespace new noexcept not not_eq nullptr operator or or_eq private protected public register reinterpret_cast return short signed sizeof static static_assert static_cast struct switch template this throw true try typedef typeid typename union unsigned using virtual void volatile wchar_t while xor xor_eq').split(' ')),
};

const CODE_LITERALS = new Set(['true', 'false', 'null', 'None', 'True', 'False', 'NULL', 'nullptr']);

/** Small, dependency-free highlighter for quiz snippets. It only adds spans;
 *  every token is escaped before it reaches the DOM. */
function highlightCode(code, language) {
  const lang = language === 'cpp' ? 'cpp' : language;
  const keywords = CODE_KEYWORDS[lang] || CODE_KEYWORDS.java;
  const source = String(code || '');
  const tokenRe = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_]\w*\b)/g;
  let html = '';
  let last = 0;
  let match;
  while ((match = tokenRe.exec(source))) {
    html += esc(source.slice(last, match.index));
    const token = match[0];
    let cls = '';
    if (token.startsWith('//') || token.startsWith('/*')) cls = 'tok-com';
    else if (token.startsWith('#')) cls = lang === 'python' ? 'tok-com' : 'tok-pre';
    else if (token.startsWith('"') || token.startsWith("'")) cls = 'tok-str';
    else if (/^\d/.test(token)) cls = 'tok-num';
    else if (CODE_LITERALS.has(token)) cls = 'tok-lit';
    else if (keywords.has(token)) cls = 'tok-kw';
    html += cls ? `<span class="${cls}">${esc(token)}</span>` : esc(token);
    last = tokenRe.lastIndex;
  }
  html += esc(source.slice(last));
  return html;
}

function quizModeInfo(mode) {
  return QUIZ_MODE_INFO[mode] || QUIZ_MODE_INFO.practice;
}

function quizTypeLabel(type) {
  return QUIZ_TYPE_LABELS[type] || String(type || 'Question').replaceAll('_', ' ');
}

function quizAttemptLabel(row) {
  if (row.label) return row.label;
  const language = LANG_NAMES[row.language] || 'Mixed';
  const level = row.level ? `Level ${row.level}` : '';
  const topic = row.topic || '';
  return [language, level, topic].filter(Boolean).join(' · ') || 'Mixed quiz';
}

function normalizeQuizSetup(catalog) {
  const params = new URLSearchParams(location.search);
  const previous = state.quizSetup || {};
  let language = params.get('language') || previous.language || 'java';
  if (!catalog.languages.some((item) => item.id === language)) language = 'java';
  let level = Number(params.get('level') || previous.level || 1);
  if (![1, 2, 3].includes(level)) level = 1;
  let mode = params.get('mode') || previous.mode || 'practice';
  let type = params.get('type') || previous.type || '';
  if (Object.prototype.hasOwnProperty.call(QUIZ_LEGACY_FOCUS, mode)) {
    type = QUIZ_LEGACY_FOCUS[mode];
    mode = mode === 'timed' ? 'test' : 'practice';
  }
  if (!QUIZ_MODE_INFO[mode]) mode = 'practice';
  if (!QUIZ_FOCUS.some((item) => item.id === type)) type = '';
  let topic = params.get('topic') || previous.topic || '';
  const languageRow = catalog.languages.find((item) => item.id === language);
  const topics = languageRow.topics.filter((item) => Number(item.levels[level] || 0) > 0);
  if (topic && !topics.some((item) => item.id === topic)) topic = '';
  return { language, level, topic, mode, type };
}

async function quizView(token) {
  if (!requireAuth()) return;
  title('Quizzes');
  stopQuizTimer();
  const params = new URLSearchParams(location.search);
  const attemptId = params.get('attempt');
  if (attemptId) return quizAttemptView(attemptId, token);
  let catalog;
  let stats = null;
  try {
    [catalog, stats] = await Promise.all([
      api('/quiz/catalog'),
      api('/quiz/stats').catch(() => null),
    ]);
  } catch (err) {
    if (err.status === 401) { state.user = null; renderTopbar(); navigate('/login', true); return; }
    throw err;
  }
  if (token !== state.routeToken) return;
  state.quizCatalog = catalog;
  state.quizStats = stats;
  state.quizSetup = normalizeQuizSetup(catalog);
  state.quiz = null;
  renderQuizSetup(token);
  if (params.get('start') === '1') startQuiz(token);
}

function renderQuizSetup(token, error = '') {
  const catalog = state.quizCatalog;
  if (!catalog) return;
  const setup = state.quizSetup;
  const language = catalog.languages.find((item) => item.id === setup.language) || catalog.languages[0];
  const level = language.levels[setup.level] || language.levels[1];
  const topics = language.topics.filter((item) => Number(item.levels[setup.level] || 0) > 0);
  const selectedTopic = topics.find((item) => item.id === setup.topic) || null;
  const available = selectedTopic
    ? Number(selectedTopic.levels[setup.level] || 0)
    : topics.reduce((sum, item) => sum + Number(item.levels[setup.level] || 0), 0);
  const stats = state.quizStats;
  const recommended = stats?.recommended;
  const summary = [
    language.name,
    level.label,
    selectedTopic ? selectedTopic.label : 'Mixed topics',
    setup.type ? quizTypeLabel(setup.type) : 'All question types',
    quizModeInfo(setup.mode).label,
  ].join(' · ');
  app.innerHTML = `<div class="view quiz-view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Quizzes</span></div>
    <div class="page-head mt-2">
      <div><h1>Quizzes</h1><p>Choose a language, level and topic, then start. Practice mode explains as you go; Test mode keeps answers hidden until you submit.</p></div>
      <a class="btn btn-ghost" href="/progress" data-link>View progress</a>
    </div>
    ${error ? `<div class="verdict verdict-fail mt-2">${esc(error)}</div>` : ''}
    <div class="quiz-setup-layout mt-2">
      <div class="panel quiz-setup-main">
        <section class="setup-step">
          <div class="setup-step-head"><span class="setup-num">1</span><div><h2>Choose a language</h2><p class="panel-sub">Every language has its own questions, examples and explanations.</p></div></div>
          <div class="quiz-lang-grid mt-2">
            ${catalog.languages.map((item) => `<button type="button" class="quiz-lang-card ${item.id === setup.language ? 'selected' : ''}" data-setup-language="${item.id}" aria-pressed="${item.id === setup.language}">
              <span class="lang-mark ${LANG_CLASS[item.id] || 'lang-c'}">${langLogoHtml(item.id)}</span>
              <span class="grow"><strong>${esc(item.name)}</strong><span>${item.total} questions</span></span>
              ${item.id === setup.language ? '<span class="setup-check">✓</span>' : ''}
            </button>`).join('')}
          </div>
        </section>

        <section class="setup-step">
          <div class="setup-step-head"><span class="setup-num">2</span><div><h2>Choose a level</h2><p class="panel-sub">Levels get harder gradually. You can change level at any time.</p></div></div>
          <div class="quiz-level-grid mt-2">
            ${[1, 2, 3].map((id) => {
              const item = language.levels[id];
              return `<button type="button" class="quiz-level-card ${id === setup.level ? 'selected' : ''}" data-setup-level="${id}" aria-pressed="${id === setup.level}">
                ${levelBadge(id)}
                <strong>${esc(item.label)}</strong>
                <span>${esc(item.hint)}</span>
                <em>${item.total} questions</em>
              </button>`;
            }).join('')}
          </div>
        </section>

        <section class="setup-step">
          <div class="setup-step-head"><span class="setup-num">3</span><div><h2>Choose a topic</h2><p class="panel-sub">Pick one topic for focused practice, or keep Mixed topics for variety.</p></div></div>
          <div class="setup-fields mt-2">
            <label class="field"><span>Topic</span>
              <select class="input" id="quiz-topic">
                <option value="">Mixed topics (${topics.reduce((sum, item) => sum + Number(item.levels[setup.level] || 0), 0)} questions)</option>
                ${topics.map((item) => `<option value="${esc(item.id)}" ${item.id === setup.topic ? 'selected' : ''}>${esc(item.label)} (${item.levels[setup.level]})</option>`).join('')}
              </select>
            </label>
            <label class="field"><span>Question focus <em class="tiny muted">optional</em></span>
              <select class="input" id="quiz-focus">
                ${QUIZ_FOCUS.map((item) => `<option value="${esc(item.id)}" ${item.id === setup.type ? 'selected' : ''}>${esc(item.label)}</option>`).join('')}
              </select>
            </label>
          </div>
        </section>

        <section class="setup-step">
          <div class="setup-step-head"><span class="setup-num">4</span><div><h2>Choose a mode</h2><p class="panel-sub">Both modes are scored on the server and saved to your account.</p></div></div>
          <div class="quiz-mode-grid mt-2">
            ${Object.entries(QUIZ_MODE_INFO).map(([id, item]) => `<button type="button" class="quiz-mode-card ${id === setup.mode ? 'selected' : ''}" data-setup-mode="${id}" aria-pressed="${id === setup.mode}">
              <span class="quiz-mode-icon">${id === 'practice' ? '◎' : '▣'}</span>
              <span class="quiz-mode-body"><strong>${esc(item.label)} mode</strong><span>${esc(item.hint)}</span></span>
              <span class="quiz-mode-arrow">${id === setup.mode ? '✓' : '→'}</span>
            </button>`).join('')}
          </div>
        </section>

        <div class="quiz-start-bar">
          <div><span class="tiny muted">Your quiz</span><strong>${esc(summary)}</strong><span class="tiny muted">${Math.min(10, available)} questions or fewer · about ${Math.max(2, Math.round(Math.min(10, available) * 0.8))} minutes</span></div>
          <button class="btn btn-primary" id="quiz-start">Start quiz →</button>
        </div>
      </div>

      <aside class="panel quiz-side">
        <div class="between"><div><h2>Your record</h2><p class="panel-sub">Saved to your account</p></div><span class="badge badge-blue">server-scored</span></div>
        <div class="mt-2">${quizStatsHtml(stats)}</div>
        ${recommended ? `<div class="quiz-recommend-card mt-3">
          <span class="eyebrow">Recommended next</span>
          <div class="quiz-recommend-head">
            <span class="lang-mark ${LANG_CLASS[recommended.language] || 'lang-c'}">${langLogoHtml(recommended.language)}</span>
            <strong>${esc(recommended.languageName)} · ${esc(recommended.levelLabel)}${recommended.topicLabel ? ` · ${esc(recommended.topicLabel)}` : ''}</strong>
          </div>
          <p>${esc(recommended.reason)}</p>
          <button class="btn btn-ghost btn-sm" type="button" id="quiz-use-recommended">Use this setup</button>
        </div>` : ''}
        <div class="quiz-note mt-3"><strong>Practice vs Test</strong><br>Practice checks each answer immediately. Test hides every answer and explanation until you submit. You can mark questions for review in both modes.</div>
      </aside>
    </div>
  </div>`;

  app.querySelectorAll('[data-setup-language]').forEach((button) => {
    button.addEventListener('click', () => {
      state.quizSetup = { ...state.quizSetup, language: button.dataset.setupLanguage, topic: '' };
      renderQuizSetup(token);
    });
  });
  app.querySelectorAll('[data-setup-level]').forEach((button) => {
    button.addEventListener('click', () => {
      const nextLevel = Number(button.dataset.setupLevel);
      const nextLanguage = state.quizCatalog.languages.find((item) => item.id === state.quizSetup.language);
      const stillValid = nextLanguage.topics.some((item) => item.id === state.quizSetup.topic && Number(item.levels[nextLevel] || 0) > 0);
      state.quizSetup = { ...state.quizSetup, level: nextLevel, topic: stillValid ? state.quizSetup.topic : '' };
      renderQuizSetup(token);
    });
  });
  app.querySelectorAll('[data-setup-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      state.quizSetup = { ...state.quizSetup, mode: button.dataset.setupMode };
      renderQuizSetup(token);
    });
  });
  document.getElementById('quiz-topic')?.addEventListener('change', (event) => {
    state.quizSetup = { ...state.quizSetup, topic: event.target.value };
    renderQuizSetup(token);
  });
  document.getElementById('quiz-focus')?.addEventListener('change', (event) => {
    state.quizSetup = { ...state.quizSetup, type: event.target.value };
    renderQuizSetup(token);
  });
  document.getElementById('quiz-start')?.addEventListener('click', () => startQuiz(token));
  document.getElementById('quiz-use-recommended')?.addEventListener('click', () => {
    const rec = state.quizStats?.recommended;
    if (!rec) return;
    state.quizSetup = {
      language: rec.language,
      level: rec.level,
      topic: rec.topic || '',
      mode: 'practice',
      type: '',
    };
    renderQuizSetup(token);
    toast('Recommended setup applied. Review it, then start when ready.');
  });
}

async function startQuiz(token) {
  const setup = state.quizSetup;
  if (!setup) return;
  stopQuizTimer();
  title('Loading quiz');
  app.innerHTML = `<div class="view"><div class="quiz-loading"><span class="spinner"></span> Loading your ${esc(quizModeInfo(setup.mode).label.toLowerCase())} quiz…</div></div>`;
  const query = new URLSearchParams({
    mode: setup.mode,
    language: setup.language,
    level: String(setup.level),
    count: '10',
  });
  if (setup.topic) query.set('topic', setup.topic);
  if (setup.type) query.set('type', setup.type);
  let payload;
  try {
    payload = await api(`/quiz/questions?${query.toString()}`);
  } catch (err) {
    if (token !== state.routeToken) return;
    renderQuizSetup(token, err.message);
    return;
  }
  if (token !== state.routeToken) return;
  if (!payload.questions?.length) {
    renderQuizSetup(token, 'No questions match that combination yet. Try Mixed topics or another level.');
    return;
  }
  state.quiz = {
    setup: { ...setup },
    mode: setup.mode,
    label: payload.label || 'Quiz',
    description: payload.description || quizModeInfo(setup.mode).hint,
    questions: payload.questions,
    index: 0,
    answers: {},
    marked: new Set(),
    feedback: {},
    hints: {},
    checking: false,
    submitted: false,
    submitting: false,
    result: null,
    statsAfter: null,
    startedAt: Date.now(),
    lastRenderedIndex: -1,
  };
  title(state.quiz.label);
  renderQuizRunner(token);
}

function quizMapHtml(quiz) {
  return quiz.questions.map((item, index) => {
    const classes = ['quiz-dot'];
    if (index === quiz.index) classes.push('active');
    if (quiz.answers[item.id] != null) classes.push('answered');
    if (quiz.marked.has(item.id)) classes.push('marked');
    const status = [
      index === quiz.index ? 'current question' : '',
      quiz.answers[item.id] != null ? 'answered' : 'not answered',
      quiz.marked.has(item.id) ? 'marked for review' : '',
    ].filter(Boolean).join(', ');
    return `<button type="button" class="${classes.join(' ')}" data-quiz-jump="${index}" aria-label="Question ${index + 1}, ${status}" ${index === quiz.index ? 'aria-current="true"' : ''}>${index + 1}</button>`;
  }).join('');
}

function renderQuizRunner(token) {
  const quiz = state.quiz;
  if (!quiz) return;
  const q = quiz.questions[quiz.index];
  if (!q) return;
  const selected = quiz.answers[q.id];
  const feedback = quiz.feedback[q.id];
  const marked = quiz.marked.has(q.id);
  const hintOpen = Boolean(quiz.hints[q.id]);
  const answeredCount = quiz.questions.filter((item) => quiz.answers[item.id] != null).length;
  const modeInfo = quizModeInfo(quiz.mode);
  const progress = Math.round(((quiz.index + 1) / quiz.questions.length) * 100);
  const codeLanguage = q.codeLanguage || quiz.setup.language;
  const optionClass = (index) => {
    const classes = ['quiz-option'];
    if (feedback) {
      if (index === feedback.correctIndex) classes.push('correct');
      else if (index === selected) classes.push('wrong');
    } else if (index === selected) classes.push('selected');
    return classes.join(' ');
  };
  app.innerHTML = `<div class="view quiz-view">
    <div class="quiz-run-top">
      <button class="btn btn-ghost btn-sm" id="quiz-exit">← Exit quiz</button>
      <div class="quiz-run-title"><strong>${esc(quiz.label)}</strong><span>${esc(modeInfo.label)} mode · ${esc(q.typeLabel || quizTypeLabel(q.type))}</span></div>
      <button class="btn btn-ghost btn-sm ${marked ? 'is-marked' : ''}" id="quiz-mark" aria-pressed="${marked}">${marked ? '★ Marked for review' : '☆ Mark for review'}</button>
    </div>
    <div class="quiz-progress-head mt-2"><span>Question ${quiz.index + 1} of ${quiz.questions.length}</span><span>${answeredCount} answered · ${quiz.marked.size} marked</span></div>
    <div class="progress-track mt-1" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}"><div class="progress-fill" style="width:${progress}%"></div></div>

    <div class="quiz-run-layout mt-2">
      <div class="panel quiz-question-panel">
        <div class="quiz-question-meta">
          <span class="badge badge-blue">${esc(q.typeLabel || quizTypeLabel(q.type))}</span>
          ${levelBadge(q.level)}
          <span class="badge badge-neutral">${esc(q.topicLabel || q.topic)}</span>
          <span class="tiny muted">About ${Number(q.estimatedSeconds) || 45}s</span>
        </div>
        <h1 class="quiz-prompt" id="quiz-prompt" tabindex="-1">${esc(q.prompt)}</h1>
        ${q.code ? `<div class="quiz-code-wrap"><pre class="code-block quiz-code"><code>${highlightCode(q.code, codeLanguage)}</code></pre></div>` : ''}
        <div class="quiz-options" role="radiogroup" aria-label="Answer options">
          ${q.options.map((option, index) => `<button type="button" class="${optionClass(index)}" role="radio" aria-checked="${selected === index}" data-quiz-option="${index}" ${feedback || quiz.checking ? 'disabled' : ''}>
            <span class="quiz-option-key">${String.fromCharCode(65 + index)}</span>
            <span class="quiz-option-text">${esc(option)}</span>
            ${feedback && index === feedback.correctIndex ? '<span class="quiz-option-tag">Correct</span>' : ''}
            ${feedback && index === selected && index !== feedback.correctIndex ? '<span class="quiz-option-tag wrong">Your answer</span>' : ''}
          </button>`).join('')}
        </div>

        ${quiz.mode === 'practice' && !feedback ? `<div class="quiz-hint-row mt-2">
          <button class="btn btn-ghost btn-sm" id="quiz-hint">${hintOpen ? 'Hide hint' : 'Show hint'}</button>
          <span class="tiny muted">Hints guide your thinking without giving away the answer.</span>
        </div>
        ${hintOpen ? `<div class="quiz-hint mt-1"><strong>Hint:</strong> ${esc(q.hint || 'No hint is available for this question.')}</div>` : ''}` : ''}

        ${feedback ? `<div class="quiz-feedback ${feedback.correct ? 'correct' : 'wrong'}" id="quiz-feedback" tabindex="-1">
          <div class="quiz-feedback-head"><span class="quiz-feedback-icon">${feedback.correct ? '✓' : '✗'}</span><strong>${feedback.correct ? 'Correct' : 'Not quite'}</strong><span class="tiny muted">${esc(feedback.concept || q.topicLabel || '')}</span></div>
          ${!feedback.correct ? `<div class="small mt-1"><b>Correct answer:</b> ${esc(feedback.correctOption)}</div>` : ''}
          ${!feedback.correct && feedback.selectedFeedback ? `<div class="small mt-1"><b>Why your choice is not right:</b> ${esc(feedback.selectedFeedback)}</div>` : ''}
          <div class="quiz-explanation mt-1">${esc(feedback.explanation)}</div>
          <div class="small muted mt-1"><b>Common misconception:</b> ${esc(feedback.misconception)}</div>
        </div>` : ''}
        ${quiz.checking ? `<div class="quiz-checking mt-2"><span class="spinner"></span> Checking your answer…</div>` : ''}
      </div>

      <aside class="panel quiz-run-side">
        <h2>Question map</h2>
        <p class="panel-sub">${esc(modeInfo.hint)}</p>
        <div class="quiz-map mt-2">${quizMapHtml(quiz)}</div>
        <div class="quiz-side-summary mt-3">
          <div><span>Answered</span><strong>${answeredCount}/${quiz.questions.length}</strong></div>
          <div><span>Marked</span><strong>${quiz.marked.size}</strong></div>
        </div>
        <div class="quiz-note mt-3">${quiz.mode === 'practice' ? 'Practice mode checks each answer immediately. Your final score is saved when you submit.' : 'Test mode keeps every answer and explanation hidden until you submit.'}</div>
        <button class="btn btn-ghost btn-sm mt-3" id="quiz-submit-side">Submit quiz</button>
      </aside>
    </div>

    <div class="quiz-nav mt-2">
      <button class="btn btn-ghost" id="quiz-prev" ${quiz.index === 0 ? 'disabled' : ''}>← Previous</button>
      <div class="quiz-nav-center"><span class="tiny muted">${selected != null ? 'Answer saved' : 'No answer yet'}</span></div>
      ${quiz.index < quiz.questions.length - 1
        ? `<button class="btn btn-primary" id="quiz-next">Next →</button>`
        : `<button class="btn btn-primary" id="quiz-submit">Submit quiz ✓</button>`}
    </div>
  </div>`;

  const focusPrompt = quiz.lastRenderedIndex !== quiz.index;
  quiz.lastRenderedIndex = quiz.index;
  if (focusPrompt) document.getElementById('quiz-prompt')?.focus({ preventScroll: true });

  app.querySelectorAll('[data-quiz-option]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!state.quiz || state.quiz.submitted || state.quiz.checking) return;
      const answer = Number(button.dataset.quizOption);
      if (state.quiz.mode === 'practice') checkQuizAnswer(token, answer);
      else {
        state.quiz.answers[q.id] = answer;
        renderQuizRunner(token);
      }
    });
  });
  document.getElementById('quiz-hint')?.addEventListener('click', () => {
    if (!state.quiz) return;
    state.quiz.hints[q.id] = !state.quiz.hints[q.id];
    renderQuizRunner(token);
  });
  document.getElementById('quiz-mark')?.addEventListener('click', () => {
    if (!state.quiz) return;
    if (state.quiz.marked.has(q.id)) state.quiz.marked.delete(q.id);
    else state.quiz.marked.add(q.id);
    renderQuizRunner(token);
  });
  document.getElementById('quiz-prev')?.addEventListener('click', () => {
    if (!state.quiz || state.quiz.index <= 0) return;
    state.quiz.index -= 1;
    renderQuizRunner(token);
  });
  document.getElementById('quiz-next')?.addEventListener('click', () => {
    if (!state.quiz) return;
    state.quiz.index = Math.min(state.quiz.questions.length - 1, state.quiz.index + 1);
    renderQuizRunner(token);
  });
  document.getElementById('quiz-submit')?.addEventListener('click', () => submitQuiz(token));
  document.getElementById('quiz-submit-side')?.addEventListener('click', () => submitQuiz(token));
  document.getElementById('quiz-exit')?.addEventListener('click', () => {
    const answered = Object.keys(state.quiz?.answers || {}).length;
    if (answered && !confirm('Leave this quiz? Your current answers will not be scored.')) return;
    state.quiz = null;
    quizView(token);
  });
  app.querySelectorAll('[data-quiz-jump]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!state.quiz) return;
      state.quiz.index = Number(button.dataset.quizJump) || 0;
      renderQuizRunner(token);
    });
  });
}

async function checkQuizAnswer(token, answer) {
  const quiz = state.quiz;
  if (!quiz || quiz.mode !== 'practice' || quiz.checking) return;
  const q = quiz.questions[quiz.index];
  if (quiz.feedback[q.id]) return;
  quiz.answers[q.id] = answer;
  quiz.checking = true;
  renderQuizRunner(token);
  try {
    const feedback = await api('/quiz/check', {
      method: 'POST',
      body: { questionId: q.id, answer, mode: 'practice' },
    });
    if (token !== state.routeToken || !state.quiz) return;
    state.quiz.feedback[q.id] = feedback;
  } catch (err) {
    if (token !== state.routeToken || !state.quiz) return;
    delete state.quiz.answers[q.id];
    toast(err.message, 'err');
  } finally {
    if (token === state.routeToken && state.quiz) {
      state.quiz.checking = false;
      renderQuizRunner(token);
      document.getElementById('quiz-feedback')?.focus({ preventScroll: true });
    }
  }
}

async function submitQuiz(token) {
  const quiz = state.quiz;
  if (!quiz || quiz.submitted || quiz.submitting) return;
  const answered = quiz.questions.filter((item) => quiz.answers[item.id] != null).length;
  const unanswered = quiz.questions.length - answered;
  const marked = quiz.marked.size;
  const message = [
    `Submit this ${quizModeInfo(quiz.mode).label.toLowerCase()} quiz?`,
    '',
    `${answered} of ${quiz.questions.length} answered${unanswered ? ` · ${unanswered} unanswered` : ''}${marked ? ` · ${marked} marked for review` : ''}.`,
    '',
    'You cannot change your answers after submitting.',
  ].join('\n');
  if (!confirm(message)) return;
  quiz.submitting = true;
  stopQuizTimer();
  app.innerHTML = `<div class="view"><div class="quiz-loading"><span class="spinner"></span> Grading your quiz on the server…</div></div>`;
  const answers = quiz.questions.map((item) => ({
    id: item.id,
    answer: quiz.answers[item.id] == null ? -1 : quiz.answers[item.id],
  }));
  try {
    const result = await api('/quiz/submit', {
      method: 'POST',
      body: {
        mode: quiz.mode,
        language: quiz.setup.language,
        level: quiz.setup.level,
        topic: quiz.setup.topic,
        answers,
        durationMs: Date.now() - quiz.startedAt,
      },
    });
    if (token !== state.routeToken) return;
    quiz.result = result;
    quiz.submitted = true;
    quiz.submitting = false;
    quiz.statsAfter = await api('/quiz/stats').catch(() => null);
    if (token !== state.routeToken) return;
    state.quizStats = quiz.statsAfter;
    renderQuizResult(token);
  } catch (err) {
    if (token !== state.routeToken) return;
    quiz.submitting = false;
    quiz.submitted = false;
    renderQuizRunner(token);
    toast(err.message, 'err');
  }
}

function quizReviewItem(detail, index, quiz) {
  const selected = detail.selected;
  const options = Array.isArray(detail.options) ? detail.options : [];
  return `<article class="quiz-review-row ${detail.correct ? 'correct' : 'wrong'}">
    <div class="quiz-review-head">
      <span class="quiz-review-mark">${detail.correct ? '✓' : '✗'}</span>
      <strong>Question ${index + 1}</strong>
      <span class="badge badge-neutral">${esc(detail.typeLabel || quizTypeLabel(detail.type))}</span>
      <span class="badge badge-neutral">${esc(detail.topicLabel || detail.topic || '')}</span>
      ${quiz.marked?.has(detail.id) ? '<span class="badge badge-blue">Marked for review</span>' : ''}
    </div>
    <div class="quiz-review-body">
      <p class="quiz-review-prompt">${esc(detail.prompt)}</p>
      ${detail.code ? `<pre class="code-block quiz-code"><code>${highlightCode(detail.code, detail.codeLanguage || detail.language)}</code></pre>` : ''}
      <div class="quiz-review-options">
        ${options.map((option, optionIndex) => {
          const isCorrect = optionIndex === detail.correctIndex;
          const isSelected = optionIndex === selected;
          return `<div class="quiz-review-option ${isCorrect ? 'correct' : ''} ${isSelected && !isCorrect ? 'wrong' : ''}">
            <span class="quiz-option-key">${String.fromCharCode(65 + optionIndex)}</span>
            <span class="grow">${esc(option)}</span>
            ${isCorrect ? '<em>Correct answer</em>' : isSelected ? '<em>Your answer</em>' : ''}
          </div>`;
        }).join('')}
      </div>
      ${selected == null && !detail.correct ? '<div class="small muted mt-1"><b>Your answer:</b> not answered</div>' : ''}
      ${!detail.correct && detail.selectedFeedback ? `<div class="quiz-explanation mt-1"><b>Why your answer was not right:</b> ${esc(detail.selectedFeedback)}</div>` : ''}
      <div class="quiz-explanation mt-1"><b>Explanation:</b> ${esc(detail.explanation)}</div>
      <div class="small muted mt-1"><b>Common misconception:</b> ${esc(detail.misconception)}</div>
    </div>
  </article>`;
}

function quizRecommendedHtml(recommended, options = {}) {
  if (!recommended) return '<div class="empty small">Take a quiz to unlock a recommendation.</div>';
  const query = new URLSearchParams({
    language: recommended.language,
    level: String(recommended.level),
    mode: 'practice',
  });
  if (recommended.topic) query.set('topic', recommended.topic);
  return `<div class="quiz-recommend-card">
    <span class="eyebrow">Recommended next</span>
    <div class="quiz-recommend-head">
      <span class="lang-mark ${LANG_CLASS[recommended.language] || 'lang-c'}">${langLogoHtml(recommended.language)}</span>
      <strong>${esc(recommended.languageName)} · ${esc(recommended.levelLabel)}${recommended.topicLabel ? ` · ${esc(recommended.topicLabel)}` : ''}</strong>
    </div>
    <p>${esc(recommended.reason)}</p>
    <div class="row wrap mt-2">
      <a class="btn btn-primary btn-sm" href="/quiz?${query.toString()}" data-link>Start recommended quiz</a>
      ${recommended.practiceTopicId ? `<a class="btn btn-ghost btn-sm" href="/t/${encodeURIComponent(recommended.practiceTopicId)}" data-link>Practice ${esc(recommended.topicLabel || 'this topic')}</a>` : ''}
    </div>
  </div>`;
}

function renderQuizResult(token) {
  const quiz = state.quiz;
  const result = quiz?.result;
  if (!quiz || !result) return;
  title('Quiz result');
  const details = Array.isArray(result.details) ? result.details : [];
  const perfect = result.total > 0 && result.score === result.total;
  const weak = (result.topicBreakdown || []).filter((item) => item.accuracy < 60);
  const recommended = quiz.statsAfter?.recommended;
  const duration = result.durationMs != null ? `${Math.max(1, Math.round(result.durationMs / 1000))}s` : 'completed';
  app.innerHTML = `<div class="view quiz-view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><a href="/quiz" data-link>Quizzes</a><span>/</span><span>Result</span></div>
    <div class="quiz-result-hero ${perfect ? 'perfect' : ''} mt-2">
      <div class="quiz-score-ring"><strong>${result.percent}%</strong><span>${result.score}/${result.total}</span></div>
      <div class="grow">
        <span class="eyebrow">${esc(quizModeInfo(result.quizMode || quiz.mode).label)} mode</span>
        <h1>${perfect ? 'Perfect score.' : result.percent >= 70 ? 'Strong work.' : 'Keep practising.'}</h1>
        <p>${esc(result.label || quiz.label)} · ${duration} · saved to your account</p>
        <div class="row wrap mt-2">
          <button class="btn btn-primary" type="button" id="quiz-retake">Retake this quiz</button>
          <button class="btn btn-ghost" type="button" id="quiz-new">Choose another quiz</button>
          <a class="btn btn-ghost" href="/progress" data-link>Progress dashboard</a>
        </div>
      </div>
    </div>

    <div class="quiz-result-grid mt-2">
      <div class="panel">
        <h2>What this score means</h2>
        <div class="quiz-stat-grid mt-2">
          <div class="stat-card"><strong>${result.score}/${result.total}</strong><span>Correct</span></div>
          <div class="stat-card"><strong>${result.percent}%</strong><span>Accuracy</span></div>
          <div class="stat-card"><strong>${details.filter((item) => item.correct).length}</strong><span>Right answers</span></div>
          <div class="stat-card"><strong>${details.length - details.filter((item) => item.correct).length}</strong><span>To review</span></div>
        </div>
        ${result.topicBreakdown?.length ? `<div class="mt-3">${result.topicBreakdown.map((item) => `<div class="quiz-mode-stat"><span>${esc(item.topicLabel || item.topic)}</span><div class="progress-track"><div class="progress-fill" style="width:${item.accuracy}%"></div></div><span class="tiny muted">${item.score}/${item.total}</span></div>`).join('')}</div>` : ''}
      </div>
      <div class="panel">
        <h2>Recommended next step</h2>
        <p class="panel-sub">Based on this attempt and your saved quiz history.</p>
        <div class="mt-2">${quizRecommendedHtml(recommended)}</div>
        ${weak.length ? `<div class="mt-3"><div class="panel-sub">Topics to revisit</div>${weak.map((item) => `<div class="quiz-weak-line"><span>${esc(item.topicLabel || item.topic)}</span><span>${item.accuracy}%</span></div>`).join('')}</div>` : ''}
      </div>
    </div>

    <div class="panel mt-2">
      <div class="between"><div><h2>Review answers</h2><p class="panel-sub">Every question, your answer and the reasoning behind the correct answer.</p></div><span class="badge badge-neutral">${details.length} questions</span></div>
      <div class="quiz-review mt-2">${details.map((detail, index) => quizReviewItem(detail, index, quiz)).join('')}</div>
    </div>
  </div>`;

  document.getElementById('quiz-retake')?.addEventListener('click', () => {
    state.quizSetup = {
      language: result.language || quiz.setup?.language || 'java',
      level: result.level || quiz.setup?.level || 1,
      topic: result.topic || '',
      mode: result.quizMode || quiz.mode || 'practice',
      type: '',
    };
    startQuiz(token);
  });
  document.getElementById('quiz-new')?.addEventListener('click', () => {
    state.quiz = null;
    quizView(token);
  });
}

async function quizAttemptView(attemptId, token) {
  title('Quiz review');
  let attempt;
  let stats = null;
  try {
    [attempt, stats] = await Promise.all([
      api(`/quiz/attempts/${encodeURIComponent(attemptId)}`),
      api('/quiz/stats').catch(() => null),
    ]);
  } catch (err) {
    if (err.status === 401) { state.user = null; renderTopbar(); navigate('/login', true); return; }
    if (err.status === 404) {
      app.innerHTML = `<div class="view"><div class="empty">That quiz attempt was not found. <a href="/quiz" data-link>Choose a quiz</a>.</div></div>`;
      return;
    }
    throw err;
  }
  if (token !== state.routeToken) return;
  state.quiz = {
    setup: {
      language: attempt.language || 'java',
      level: attempt.level || 1,
      topic: attempt.topic || '',
      mode: attempt.quizMode || 'test',
      type: '',
    },
    mode: attempt.quizMode || 'test',
    label: attempt.label || 'Quiz attempt',
    questions: attempt.details || [],
    index: 0,
    answers: {},
    marked: new Set(),
    feedback: {},
    hints: {},
    submitted: true,
    submitting: false,
    result: attempt,
    statsAfter: stats,
    startedAt: Date.now(),
    lastRenderedIndex: -1,
  };
  renderQuizResult(token);
}

function quizStatsHtml(stats) {
  if (!stats || !stats.attempts) {
    return `<div class="empty small">No quiz attempts yet. Your first result will be saved here.</div>`;
  }
  return `<div class="quiz-stat-grid">
    <div class="stat-card"><strong>${stats.attempts}</strong><span>Attempts</span></div>
    <div class="stat-card"><strong>${stats.accuracy}%</strong><span>Accuracy</span></div>
    <div class="stat-card"><strong>${stats.uniqueQuestionsCorrect || 0}</strong><span>Questions correct</span></div>
    <div class="stat-card"><strong>${stats.best ? `${stats.best.score}/${stats.best.total}` : '—'}</strong><span>Best attempt</span></div>
  </div>
  <div class="mt-2">
    ${(stats.byLanguage || []).map((item) => `<div class="quiz-mode-stat"><span>${esc(item.name || LANG_NAMES[item.language] || item.language)}</span><div class="progress-track"><div class="progress-fill" style="width:${item.accuracy}%"></div></div><span class="tiny muted">${item.accuracy}%</span></div>`).join('')}
  </div>`;
}

/* ---------------- progress dashboard ---------------- */
function progressLanguageCard(item) {
  const name = item.name || LANG_NAMES[item.language] || item.language;
  const query = new URLSearchParams({ language: item.language, level: '1', mode: 'practice' });
  return `<div class="progress-lang-card">
    <div class="between"><div class="row"><span class="lang-mark ${LANG_CLASS[item.language] || 'lang-c'}">${langLogoHtml(item.language)}</span><div><strong>${esc(name)}</strong><span class="tiny muted">${item.attempts || 0} attempt${item.attempts === 1 ? '' : 's'}</span></div></div><span class="progress-lang-score">${item.attempts ? `${item.accuracy}%` : '—'}</span></div>
    <div class="progress-track mt-2"><div class="progress-fill" style="width:${item.coverage || 0}%"></div></div>
    <div class="between mt-1"><span class="tiny muted">${item.correctCount || 0} of ${item.available || 0} questions correct</span><span class="tiny muted">${item.coverage || 0}% coverage</span></div>
    <div class="row wrap mt-2"><a class="btn btn-ghost btn-sm" href="/quiz?${query.toString()}" data-link>Quiz ${esc(name)}</a><a class="btn btn-ghost btn-sm" href="/l/${encodeURIComponent(item.language)}" data-link>Practice</a></div>
  </div>`;
}

function progressLevelRows(byLevel) {
  return ['java', 'python', 'c', 'cpp'].map((language) => {
    const rows = byLevel.filter((item) => item.language === language);
    return `<div class="level-row">
      <div class="level-lang"><span class="lang-mark ${LANG_CLASS[language] || 'lang-c'}">${langLogoHtml(language)}</span><strong>${esc(LANG_NAMES[language] || language)}</strong></div>
      ${[1, 2, 3].map((level) => {
        const row = rows.find((item) => Number(item.level) === level) || { completion: 0, accuracy: 0, attempts: 0, correctCount: 0, available: 10 };
        return `<div class="level-cell">
          <div class="between"><span class="tiny muted">Level ${level}</span><span class="tiny muted">${row.attempts || 0} attempt${row.attempts === 1 ? '' : 's'}</span></div>
          <strong>${row.completion || 0}% complete</strong>
          <div class="progress-track mt-1"><div class="progress-fill" style="width:${row.completion || 0}%"></div></div>
          <span class="tiny muted">${row.correctCount || 0}/${row.available || 0} correct · ${row.accuracy || 0}% accuracy</span>
        </div>`;
      }).join('')}
    </div>`;
  }).join('');
}

async function progressView(token) {
  if (!requireAuth()) return;
  title('Progress');
  let stats;
  try {
    stats = await api('/quiz/stats');
  } catch (err) {
    if (err.status === 401) { state.user = null; renderTopbar(); navigate('/login', true); return; }
    throw err;
  }
  if (token !== state.routeToken) return;
  state.quizStats = stats;
  const byLanguage = stats.byLanguage || [];
  const byLevel = stats.byLevel || [];
  const weak = stats.weakTopics || [];
  const topics = (stats.byTopic || []).filter((item) => item.total > 0);
  const trend = (stats.improvement || []).slice(-12);
  const recent = stats.recent || [];
  const recommended = stats.recommended;
  const hasAttempts = stats.attempts > 0;
  app.innerHTML = `<div class="view progress-view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Progress</span></div>
    <div class="page-head mt-2">
      <div><h1>Your progress</h1><p>See what is improving, what needs another look, and the best next quiz to take. Every number here comes from your saved attempts.</p></div>
      <div class="row wrap"><a class="btn btn-primary" href="/quiz" data-link>Start a quiz</a><a class="btn btn-ghost" href="/dashboard" data-link>Dashboard</a></div>
    </div>

    ${!hasAttempts ? `<div class="panel mt-2 progress-empty">
      <div><span class="eyebrow">No quiz attempts yet</span><h2>Your progress starts with one short quiz.</h2><p>Take ten questions in Practice mode. You will get an explanation after each answer, and the result will appear here.</p><div class="row wrap mt-2"><a class="btn btn-primary" href="/quiz?language=java&level=1&mode=practice" data-link>Start with Java · Level 1</a><a class="btn btn-ghost" href="/quiz?language=python&level=1&mode=practice" data-link>Start with Python · Level 1</a></div></div>
    </div>` : `<div class="stat-grid mt-2">
      <div class="stat-card"><strong>${stats.attempts}</strong><span>Quiz attempts</span></div>
      <div class="stat-card"><strong>${stats.accuracy}%</strong><span>Overall accuracy</span></div>
      <div class="stat-card"><strong>${stats.uniqueQuestionsCorrect || 0}</strong><span>Questions answered correctly</span></div>
      <div class="stat-card"><strong>${stats.best ? `${stats.best.score}/${stats.best.total}` : '—'}</strong><span>Best attempt</span></div>
    </div>`}

    <div class="progress-lang-grid mt-2">
      ${byLanguage.map(progressLanguageCard).join('')}
    </div>

    <div class="dash-grid mt-2">
      <div class="panel">
        <div class="between"><div><h2>Recommended next quiz</h2><p class="panel-sub">A short next step based on your accuracy and coverage.</p></div><span class="badge badge-blue">personalised</span></div>
        <div class="mt-2">${quizRecommendedHtml(recommended)}</div>
      </div>
      <div class="panel">
        <div class="between"><div><h2>Weak topics</h2><p class="panel-sub">Topics below 60% after at least two answers.</p></div><span class="badge badge-neutral">${weak.length}</span></div>
        ${weak.length ? `<div class="weak-topic-list mt-2">${weak.map((item) => {
          const practiceHref = item.practiceTopicId ? `/t/${encodeURIComponent(item.practiceTopicId)}` : null;
          const quizHref = `/quiz?language=${encodeURIComponent(item.language || 'java')}&level=${Number(item.level) || 1}&topic=${encodeURIComponent(item.topic || '')}&mode=practice`;
          return `<div class="weak-topic">
            <div class="grow"><strong>${esc(item.topicLabel || item.topic)}</strong><span class="tiny muted">${esc(LANG_NAMES[item.language] || item.language || 'Mixed')} · Level ${Number(item.level) || 1} · ${item.score}/${item.total} correct</span><div class="progress-track mt-1"><div class="progress-fill" style="width:${item.accuracy}%"></div></div></div>
            <div class="weak-topic-actions"><span class="badge badge-l3">${item.accuracy}%</span>${practiceHref ? `<a class="tiny" href="${practiceHref}" data-link>Practice</a>` : ''}<a class="tiny" href="${quizHref}" data-link>Retry quiz</a></div>
          </div>`;
        }).join('')}</div>` : `<div class="empty small mt-2">${hasAttempts ? 'No topic is below 60% right now. Keep the streak going with a mixed quiz.' : 'Answer at least two questions in a topic to unlock weak-topic tracking.'}</div>`}
      </div>
    </div>

    <div class="panel mt-2">
      <div class="between"><div><h2>Level completion</h2><p class="panel-sub">Completion counts distinct questions you have answered correctly at least once.</p></div><a class="tiny" href="/quiz" data-link>Take another quiz →</a></div>
      <div class="level-table mt-2">${progressLevelRows(byLevel)}</div>
    </div>

    <div class="dash-grid mt-2">
      <div class="panel">
        <div class="between"><div><h2>Recent accuracy</h2><p class="panel-sub">Your last ${trend.length || 0} scored attempts, oldest to newest.</p></div></div>
        ${trend.length ? `<div class="trend-list mt-2">${trend.map((item) => `<div class="trend-row"><span class="trend-date">${fmtDate(item.createdAt)}</span><div class="progress-track"><div class="progress-fill" style="width:${item.percent}%"></div></div><span class="trend-score">${item.percent}%</span></div>`).join('')}</div>` : '<div class="empty small mt-2">No scored attempts yet.</div>'}
      </div>
      <div class="panel">
        <div class="between"><div><h2>Topic performance</h2><p class="panel-sub">Only topics you have answered are shown.</p></div><span class="badge badge-neutral">${topics.length}</span></div>
        ${topics.length ? `<div class="table-wrap mt-2"><table class="table"><thead><tr><th>Topic</th><th>Language</th><th>Level</th><th>Accuracy</th></tr></thead><tbody>
          ${topics.slice(0, 12).map((item) => `<tr><td><a href="${item.practiceTopicId ? `/t/${encodeURIComponent(item.practiceTopicId)}` : '/quiz'}" data-link>${esc(item.topicLabel || item.topic)}</a></td><td>${esc(LANG_NAMES[item.language] || item.language || '—')}</td><td>${Number(item.level) || '—'}</td><td><span class="badge ${item.accuracy >= 70 ? 'badge-green' : item.accuracy >= 40 ? 'badge-l2' : 'badge-l3'}">${item.accuracy}%</span></td></tr>`).join('')}
        </tbody></table></div>${topics.length > 12 ? `<div class="tiny muted mt-1">Showing 12 of ${topics.length} attempted topics.</div>` : ''}` : '<div class="empty small mt-2">Answer a quiz to see topic-by-topic performance.</div>'}
      </div>
    </div>

    <div class="panel mt-2">
      <div class="between"><div><h2>Quiz history</h2><p class="panel-sub">Every scored attempt is saved to this account.</p></div><span class="badge badge-neutral">${recent.length} recent</span></div>
      ${recent.length ? `<div class="table-wrap mt-2"><table class="table"><thead><tr><th>Quiz</th><th>Mode</th><th>Score</th><th>When</th><th></th></tr></thead><tbody>
        ${recent.map((row) => `<tr><td><strong>${esc(quizAttemptLabel(row))}</strong></td><td>${esc(quizModeInfo(row.quizMode || row.mode).label)}</td><td><span class="badge ${row.percent >= 70 ? 'badge-green' : row.percent >= 40 ? 'badge-l2' : 'badge-l3'}">${row.score}/${row.total} · ${row.percent}%</span></td><td class="muted">${fmtDate(row.createdAt)} · ${timeAgo(row.createdAt)}</td><td><a class="tiny" href="/quiz?attempt=${row.id}" data-link>Review</a></td></tr>`).join('')}
      </tbody></table></div>` : '<div class="empty small mt-2">No quiz history yet.</div>'}
    </div>
  </div>`;
}

/* ---------------- multi-language comparison ---------------- */
const COMPARE_TOPICS = [
  {
    id: 'hello', name: 'Hello, world', note: 'Every program needs an entry point. Java wraps it in a class; Python runs top-level code directly.',
    java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, world!");\n    }\n}',
    python: 'print("Hello, world!")',
    c: '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, world!\\n");\n    return 0;\n}',
    cpp: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, world!\\n";\n    return 0;\n}',
  },
  {
    id: 'variables', name: 'Variables and output', note: 'Java and C/C++ require an explicit type. Python infers it at runtime.',
    java: 'int age = 16;\ndouble price = 9.5;\nString name = "Ada";\nSystem.out.println(name + " is " + age);',
    python: 'age = 16\nprice = 9.5\nname = "Ada"\nprint(f"{name} is {age}")',
    c: 'int age = 16;\ndouble price = 9.5;\nchar name[] = "Ada";\nprintf("%s is %d\\n", name, age);',
    cpp: 'int age = 16;\ndouble price = 9.5;\nstd::string name = "Ada";\nstd::cout << name << " is " << age << "\\n";',
  },
  {
    id: 'input', name: 'Reading input', note: 'Java uses Scanner, Python uses input(), C uses scanf with addresses, C++ uses the stream operator.',
    java: 'Scanner sc = new Scanner(System.in);\nint n = sc.nextInt();\nSystem.out.println(n * 2);',
    python: 'n = int(input())\nprint(n * 2)',
    c: 'int n;\nscanf("%d", &n);\nprintf("%d\\n", n * 2);',
    cpp: 'int n;\nstd::cin >> n;\nstd::cout << n * 2 << "\\n";',
  },
  {
    id: 'branch', name: 'If / else', note: 'The logic is identical; only the punctuation and boolean keywords differ.',
    java: 'if (score >= 50) {\n    System.out.println("pass");\n} else {\n    System.out.println("retry");\n}',
    python: 'if score >= 50:\n    print("pass")\nelse:\n    print("retry")',
    c: 'if (score >= 50) {\n    printf("pass\\n");\n} else {\n    printf("retry\\n");\n}',
    cpp: 'if (score >= 50) {\n    std::cout << "pass\\n";\n} else {\n    std::cout << "retry\\n";\n}',
  },
  {
    id: 'loop', name: 'For loop', note: 'Python iterates over a range; the other three use the classic init / condition / update loop.',
    java: 'for (int i = 1; i <= 5; i++) {\n    System.out.println(i);\n}',
    python: 'for i in range(1, 6):\n    print(i)',
    c: 'for (int i = 1; i <= 5; i++) {\n    printf("%d\\n", i);\n}',
    cpp: 'for (int i = 1; i <= 5; i++) {\n    std::cout << i << "\\n";\n}',
  },
  {
    id: 'function', name: 'Functions', note: 'Java methods live inside a class. Python uses def, and C/C++ need a return type.',
    java: 'static int square(int n) {\n    return n * n;\n}\n// call: square(6)',
    python: 'def square(n):\n    return n * n\n\n# call: square(6)',
    c: 'int square(int n) {\n    return n * n;\n}\n/* call: square(6) */',
    cpp: 'int square(int n) {\n    return n * n;\n}\n// call: square(6)',
  },
  {
    id: 'array', name: 'Arrays and lists', note: 'Java arrays have a fixed length, Python lists grow, C arrays are fixed, and C++ offers std::vector.',
    java: 'int[] scores = {90, 75, 88};\nSystem.out.println(scores.length);',
    python: 'scores = [90, 75, 88]\nprint(len(scores))',
    c: 'int scores[] = {90, 75, 88};\nprintf("%d\\n", (int)(sizeof(scores) / sizeof(scores[0])));',
    cpp: 'std::vector<int> scores{90, 75, 88};\nstd::cout << scores.size() << "\\n";',
  },
  {
    id: 'string', name: 'Strings', note: 'Java and Python strings are objects with methods; C strings are character arrays ended by a NUL byte.',
    java: 'String word = "Logic";\nSystem.out.println(word.length());\nSystem.out.println(word.toUpperCase());',
    python: 'word = "Logic"\nprint(len(word))\nprint(word.upper())',
    c: '#include <string.h>\nchar word[] = "Logic";\nprintf("%zu\\n", strlen(word));',
    cpp: 'std::string word = "Logic";\nstd::cout << word.size() << "\\n";\nstd::cout << word << "\\n";',
  },
];

async function compareView(token) {
  title('Compare languages');
  const requested = new URLSearchParams(location.search).get('concept');
  const initial = COMPARE_TOPICS.find((t) => t.id === requested) || COMPARE_TOPICS[0];
  app.innerHTML = `<div class="view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Compare languages</span></div>
    <div class="page-head mt-2">
      <div><h1>One idea, four languages</h1><p>See the same logic written in Java, Python, C and C++. The concepts transfer; the syntax is what changes.</p></div>
      <a class="btn btn-primary" href="/#languages" data-link>Practise a language</a>
    </div>
    <div class="compare-tabs" role="tablist">
      ${COMPARE_TOPICS.map((topic) => `<button type="button" class="compare-tab ${topic.id === initial.id ? 'active' : ''}" data-compare-tab="${topic.id}" role="tab" aria-selected="${topic.id === initial.id}">${esc(topic.name)}</button>`).join('')}
    </div>
    <div id="compare-stage" class="compare-stage"></div>
    <div class="panel mt-3">
      <div class="between"><div><h2>Which should I learn first?</h2><p class="panel-sub">There is no single answer — but here is a practical guide.</p></div></div>
      <div class="compare-guide mt-2">
        <div><span class="lang-mark lang-python">${langLogoHtml('python')}</span><div><strong>Python</strong><p>Fastest feedback and least syntax noise. Best when you want to focus purely on logic.</p></div></div>
        <div><span class="lang-mark lang-java">${langLogoHtml('java')}</span><div><strong>Java</strong><p>Explicit types and classes teach structure. Common in university courses and enterprise work.</p></div></div>
        <div><span class="lang-mark lang-c">${langLogoHtml('c')}</span><div><strong>C</strong><p>Shows memory and how computers really work. Smaller language, sharper edges.</p></div></div>
        <div><span class="lang-mark lang-cpp">${langLogoHtml('cpp')}</span><div><strong>C++</strong><p>Adds objects, templates and the STL on top of C. Powerful, but more to learn at once.</p></div></div>
      </div>
    </div>
  </div>`;
  renderCompare(initial.id);
  app.querySelectorAll('[data-compare-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      app.querySelectorAll('[data-compare-tab]').forEach((el) => {
        const on = el === btn;
        el.classList.toggle('active', on);
        el.setAttribute('aria-selected', String(on));
      });
      renderCompare(btn.dataset.compareTab);
    });
  });
}

function renderCompare(topicId) {
  const topic = COMPARE_TOPICS.find((t) => t.id === topicId) || COMPARE_TOPICS[0];
  const host = document.getElementById('compare-stage');
  if (!host) return;
  const langs = [
    { id: 'java', name: 'Java', cls: 'lang-java' },
    { id: 'python', name: 'Python', cls: 'lang-python' },
    { id: 'c', name: 'C', cls: 'lang-c' },
    { id: 'cpp', name: 'C++', cls: 'lang-cpp' },
  ];
  host.innerHTML = `<div class="compare-head"><h2>${esc(topic.name)}</h2><p>${esc(topic.note)}</p></div>
    <div class="compare-grid">
      ${langs.map((lang) => `<div class="compare-card">
        <div class="compare-card-head"><span class="lang-mark ${lang.cls}">${langLogoHtml(lang.id)}</span><strong>${esc(lang.name)}</strong><button class="btn btn-ghost btn-sm" data-compare-copy="${topic.id}" data-lang="${lang.id}">Copy</button></div>
        <pre class="code-block compare-code"><code>${esc(topic[lang.id] || '')}</code></pre>
        <a class="compare-practice" href="/l/${lang.id}" data-link>Practise ${esc(lang.name)} →</a>
      </div>`).join('')}
    </div>`;
  host.querySelectorAll('[data-compare-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = topic[btn.dataset.lang] || '';
      try {
        await navigator.clipboard.writeText(code);
        btn.textContent = 'Copied';
        setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
      } catch (_) {
        toast('Copy failed — select the code manually.', 'err');
      }
    });
  });
}

/* ---------------- profile ---------------- */
async function profileView(token) {
  if (!requireAuth()) return;
  title('Profile');
  const [profile, stats] = await Promise.all([api('/profile'), api('/stats')]);
  if (token !== state.routeToken) return;
  const total = profile.totalQuestions || stats.totals.questions || 0;
  const completed = profile.completed || 0;
  const byLang = new Map((profile.byLanguage || []).map((row) => [row.language, row]));
  app.innerHTML = `<div class="view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Profile</span></div>
    <div class="page-head mt-2"><div><h1>Your profile</h1><p>Persistent progress, language breakdown and recent submissions.</p></div><button class="btn btn-danger" id="logout-profile">Sign out</button></div>
    <div class="profile-grid">
      <div class="panel profile-card">
        <div class="avatar-lg">${esc((state.user.username || 'U').slice(0, 1).toUpperCase())}</div>
        <h2>${esc(state.user.username)}</h2>
        <div class="email">${esc(state.user.email)}</div>
        <div class="role"><span class="badge ${state.user.role === 'admin' ? 'badge-blue' : 'badge-neutral'}">${esc(state.user.role)}</span></div>
        <div class="joined">Member since ${fmtDate(profile.user?.created_at || state.user.createdAt || Date.now())}</div>
      </div>
      <div>
        <div class="stat-grid">
          <div class="stat-card"><strong>${completed}</strong><span>Completed</span></div>
          <div class="stat-card"><strong>${profile.attempted || 0}</strong><span>Attempted</span></div>
          <div class="stat-card"><strong>${total}</strong><span>Total questions</span></div>
          <div class="stat-card"><strong>${pct(completed, total)}%</strong><span>Overall</span></div>
        </div>
        <div class="panel mt-2">
          <h2>Language breakdown</h2>
          <div class="lang-progress mt-2">
            ${(stats.languages || []).map((lang) => {
              const row = byLang.get(lang.id) || { completed: 0, attempted: 0 };
              return `<div class="lang-progress-row">
                <span class="lang-mark ${LANG_CLASS[lang.id] || 'lang-c'}">${langLogoHtml(lang.id)}</span>
                <div><div class="name">${esc(lang.name)}</div><div class="meta">${row.completed || 0} completed · ${row.attempted || 0} attempted</div><div class="progress-track mt-1"><div class="progress-fill" style="width:${pct(row.completed || 0, lang.questions || 0)}%"></div></div></div>
                <span class="tiny muted">${pct(row.completed || 0, lang.questions || 0)}%</span>
              </div>`;
            }).join('')}
          </div>
        </div>
        <div class="panel mt-2">
          <h2>Recent submissions</h2>
          ${profile.recent?.length ? `<div class="table-wrap mt-2"><table class="table"><thead><tr><th>Question</th><th>Status</th><th>Score</th><th>When</th></tr></thead><tbody>
            ${profile.recent.map((row) => `<tr><td><a href="/q/${encodeURIComponent(row.questionId)}" data-link>${esc(row.title)}</a></td><td><span class="badge ${submissionStatusMeta(row.status).cls}">${esc(submissionStatusMeta(row.status).label)}</span></td><td class="num">${row.passed ?? 0}/${row.total ?? 0}</td><td class="muted">${timeAgo(row.createdAt)}</td></tr>`).join('')}
          </tbody></table></div>` : `<div class="empty mt-2">No submissions yet.</div>`}
        </div>
      </div>
    </div>
  </div>`;
  document.getElementById('logout-profile')?.addEventListener('click', doLogout);
}

/* ---------------- admin ---------------- */
async function adminView(token) {
  if (!requireAuth()) return;
  if (state.user.role !== 'admin') { toast('Admin access required.', 'err'); navigate('/dashboard', true); return; }
  title('Admin');
  const search = new URLSearchParams(location.search).get('search') || '';
  const [stats, questions] = await Promise.all([
    api('/admin/stats'),
    api(`/admin/questions?search=${encodeURIComponent(search)}&limit=100`),
  ]);
  if (token !== state.routeToken) return;

  const topicOptions = (stats.perTopic || []).map((row) =>
    `<option value="${esc(row.topicId)}">${esc(row.language.toUpperCase())} · ${esc(row.name)}</option>`).join('');
  const typeOptions = ['coding', 'predict_output', 'debug', 'complete_code', 'mcq', 'concept', 'practical']
    .map((type) => `<option value="${type}">${type.replaceAll('_', ' ')}</option>`).join('');

  app.innerHTML = `<div class="view">
    <div class="crumb"><a href="/" data-link>Home</a><span>/</span><span>Admin</span></div>
    <div class="page-head mt-2"><div><h1>Admin console</h1><p>Content audit, question CRUD and importer. Authorisation is enforced by the API, not just hidden in the UI.</p></div><span class="badge badge-blue">${stats.users} users · ${stats.submissions} submissions</span></div>
    <div class="stat-grid">
      ${(stats.perLanguage || []).map((row) => `<div class="stat-card"><strong>${row.questions}</strong><span>${esc(row.name)} · ${row.verified} verified</span></div>`).join('')}
    </div>
    <div class="admin-grid mt-2">
      <div class="panel">
        <div class="between"><h2>Questions by topic</h2><span class="tiny muted">${(stats.perTopic || []).length} topics</span></div>
        <div class="table-wrap mt-2"><table class="table"><thead><tr><th>Topic</th><th>Language</th><th>Questions</th><th>Verified</th></tr></thead><tbody>
          ${(stats.perTopic || []).map((row) => `<tr><td>${esc(row.name)}</td><td><span class="badge badge-neutral">${esc(row.language)}</span></td><td class="num">${row.questions}</td><td class="num">${row.verified}</td></tr>`).join('')}
        </tbody></table></div>
      </div>
      <div class="panel">
        <h2>Import content</h2>
        <p class="panel-sub">Importer is idempotent. Run it after adding a verified bank JSON.</p>
        <div class="import-box mt-2">
          <button class="btn btn-primary btn-block" id="import-all">Import all verified bank files</button>
          <div class="import-row"><input class="input" id="import-file" placeholder="cpp/patterns.json"><button class="btn btn-ghost" id="import-topic">Import file</button></div>
          <div class="tiny muted">The path is confined to <span class="mono">data/bank/</span> by the backend.</div>
        </div>
        <div class="info-box mt-2">Admin edits are written to SQLite and marked <strong>unverified</strong>. The JSON bank remains canonical, so re-importing that topic intentionally overwrites local edits.</div>
      </div>
    </div>
    <div class="panel mt-2" id="question-editor-panel" hidden>
      <div class="between"><div><h2 id="question-editor-title">New question</h2><p class="panel-sub">Hidden tests are shown here only because this endpoint is admin-only.</p></div><button class="btn btn-ghost btn-sm" id="question-editor-cancel" type="button">Close</button></div>
      <form class="admin-form mt-2" id="question-form">
        <input type="hidden" id="q-id">
        <div class="form-grid">
          <div class="field span-2"><label for="q-title">Title</label><input class="input" id="q-title" maxlength="200" required></div>
          <div class="field"><label for="q-topic">Topic</label><select class="select" id="q-topic" required>${topicOptions}</select></div>
          <div class="field"><label for="q-level">Level</label><select class="select" id="q-level"><option value="1">1 · Beginner</option><option value="2">2 · Intermediate</option><option value="3">3 · Advanced</option></select></div>
          <div class="field"><label for="q-type">Type</label><select class="select" id="q-type">${typeOptions}</select></div>
          <div class="field"><label for="q-seq">Sequence</label><input class="input" id="q-seq" type="number" min="1" placeholder="Auto"></div>
        </div>
        <div class="field"><label for="q-statement">Problem statement</label><textarea class="textarea" id="q-statement" rows="5" required></textarea></div>
        <details class="editor-advanced"><summary>Learning metadata and starter code</summary>
          <div class="form-grid mt-2">
            <div class="field"><label for="q-objective">Objective</label><input class="input" id="q-objective"></div>
            <div class="field"><label for="q-complexity">Complexity note</label><input class="input" id="q-complexity"></div>
            <div class="field span-2"><label for="q-concept">Concept explanation</label><textarea class="textarea" id="q-concept" rows="3"></textarea></div>
            <div class="field"><label for="q-input-format">Input format</label><input class="input" id="q-input-format"></div>
            <div class="field"><label for="q-output-format">Output format</label><input class="input" id="q-output-format"></div>
            <div class="field span-2"><label for="q-constraints">Constraints</label><input class="input" id="q-constraints"></div>
            <div class="field span-2"><label for="q-starter">Starter code</label><textarea class="textarea code-input" id="q-starter" rows="8"></textarea></div>
          </div>
        </details>
        <details class="editor-advanced"><summary>Examples, hints and evaluation tests</summary>
          <div class="form-grid mt-2">
            <div class="field span-2"><label for="q-examples">Examples — JSON array of {input, output, explanation}</label><textarea class="textarea code-input" id="q-examples" rows="6">[]</textarea></div>
            <div class="field span-2"><label for="q-hints">Progressive hints — one per line</label><textarea class="textarea" id="q-hints" rows="4"></textarea></div>
            <div class="field span-2"><label for="q-tests">Evaluation tests — JSON array of {input, output, hidden}</label><textarea class="textarea code-input" id="q-tests" rows="7">[]</textarea></div>
            <div class="field"><label for="q-edge-cases">Edge cases — JSON array</label><textarea class="textarea code-input" id="q-edge-cases" rows="3">[]</textarea></div>
            <div class="field"><label for="q-tags">Tags — JSON array</label><textarea class="textarea code-input" id="q-tags" rows="3">[]</textarea></div>
          </div>
        </details>
        <details class="editor-advanced"><summary>Reference solution</summary>
          <div class="form-grid mt-2">
            <div class="field span-2"><label for="q-solution-code">Solution code</label><textarea class="textarea code-input" id="q-solution-code" rows="10"></textarea></div>
            <div class="field"><label for="q-solution-en">Explanation (English)</label><textarea class="textarea" id="q-solution-en" rows="4"></textarea></div>
            <div class="field"><label for="q-solution-hi">Explanation (Hindi)</label><textarea class="textarea" id="q-solution-hi" rows="4"></textarea></div>
          </div>
        </details>
        <div class="row mt-2"><button class="btn btn-primary" id="q-save" type="submit">Save question</button><button class="btn btn-ghost" id="q-cancel" type="button">Cancel</button><span class="tiny muted">Saving marks the question unverified until the bank verifier runs.</span></div>
      </form>
    </div>
    <div class="panel mt-2">
      <div class="between"><div><h2>Question browser</h2><span class="tiny muted">${questions.length} shown</span></div><button class="btn btn-primary btn-sm" id="admin-new">New question</button></div>
      <form class="search-row mt-2" id="admin-search"><input class="input" id="admin-search-input" value="${esc(search)}" placeholder="Search by title or id…"><button class="btn btn-ghost" type="submit">Search</button></form>
      <div class="table-wrap"><table class="table"><thead><tr><th>ID</th><th>Title</th><th>Topic</th><th>Level</th><th>Verified</th><th>Actions</th></tr></thead><tbody>
        ${questions.map((q) => `<tr><td class="mono tiny">${esc(q.id)}</td><td class="wrap-cell">${esc(q.title)}</td><td class="mono tiny">${esc(q.topic_id)}</td><td>${levelBadge(q.level)}</td><td>${q.verified ? '<span class="badge badge-green">yes</span>' : '<span class="badge badge-l2">no</span>'}</td><td><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="${esc(q.id)}">Edit</button><button class="btn btn-danger btn-sm" data-delete="${esc(q.id)}">Delete</button></div></td></tr>`).join('')}
      </tbody></table></div>
    </div>
  </div>`;

  const panel = document.getElementById('question-editor-panel');
  const form = document.getElementById('question-form');
  let editingId = null;
  const text = (id) => document.getElementById(id).value;
  const set = (id, value) => { document.getElementById(id).value = value ?? ''; };
  const openEditor = (detail = null) => {
    editingId = detail?.question?.id || null;
    form.reset();
    panel.hidden = false;
    document.getElementById('question-editor-title').textContent = editingId ? 'Edit question' : 'New question';
    document.getElementById('q-id').value = editingId || '';
    if (detail) {
      const q = detail.question;
      set('q-title', q.title); set('q-topic', q.topic_id); set('q-level', q.level); set('q-type', q.type);
      set('q-seq', q.seq); set('q-statement', q.statement); set('q-objective', q.objective);
      set('q-complexity', q.complexity); set('q-concept', q.concept); set('q-input-format', q.input_format);
      set('q-output-format', q.output_format); set('q-constraints', q.constraints); set('q-starter', q.starter_code);
      set('q-examples', JSON.stringify(detail.examples || [], null, 2));
      set('q-hints', (detail.hints || []).join('\n'));
      set('q-tests', JSON.stringify(detail.tests || [], null, 2));
      set('q-edge-cases', JSON.stringify(q.edgeCases || [], null, 2));
      set('q-tags', JSON.stringify(q.tags || [], null, 2));
      set('q-solution-code', detail.solution?.code || '');
      set('q-solution-en', detail.solution?.explanationEn || '');
      set('q-solution-hi', detail.solution?.explanationHi || '');
    } else {
      set('q-examples', '[]'); set('q-tests', '[]'); set('q-edge-cases', '[]'); set('q-tags', '[]');
      if (document.getElementById('q-topic').options.length) document.getElementById('q-topic').selectedIndex = 0;
      document.getElementById('q-type').value = 'coding';
      document.getElementById('q-level').value = '1';
    }
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const parse = (id, label) => {
    try { return JSON.parse(text(id) || '[]'); }
    catch (_) { throw new Error(`${label} is not valid JSON.`); }
  };

  document.getElementById('admin-new')?.addEventListener('click', () => openEditor());
  document.getElementById('question-editor-cancel')?.addEventListener('click', () => { panel.hidden = true; });
  document.getElementById('q-cancel')?.addEventListener('click', () => { panel.hidden = true; });
  document.querySelectorAll('[data-edit]').forEach((button) => {
    button.addEventListener('click', async () => {
      try {
        const detail = await api(`/admin/questions/${encodeURIComponent(button.dataset.edit)}`);
        openEditor(detail);
      } catch (err) { toast(err.message, 'err'); }
    });
  });
  document.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', async () => {
      const id = button.dataset.delete;
      if (!confirm(`Delete question ${id}? Questions with learner history are protected and cannot be deleted.`)) return;
      try {
        await api(`/admin/questions/${encodeURIComponent(id)}`, { method: 'DELETE' });
        toast('Question deleted.');
        navigate(search ? `/admin?search=${encodeURIComponent(search)}` : '/admin');
      } catch (err) { toast(err.message, 'err'); }
    });
  });
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      const solutionCode = text('q-solution-code');
      const payload = {
        title: text('q-title'),
        topicId: text('q-topic'),
        level: Number(text('q-level')),
        type: text('q-type'),
        seq: text('q-seq') ? Number(text('q-seq')) : undefined,
        statement: text('q-statement'),
        objective: text('q-objective'),
        concept: text('q-concept'),
        inputFormat: text('q-input-format'),
        outputFormat: text('q-output-format'),
        constraints: text('q-constraints'),
        complexity: text('q-complexity'),
        starterCode: text('q-starter'),
        examples: parse('q-examples', 'Examples'),
        tests: parse('q-tests', 'Evaluation tests'),
        hints: text('q-hints').split(/\r?\n/).map((hint) => hint.trim()).filter(Boolean),
        edgeCases: parse('q-edge-cases', 'Edge cases'),
        tags: parse('q-tags', 'Tags'),
        solution: solutionCode.trim() ? {
          code: solutionCode,
          explanationEn: text('q-solution-en'),
          explanationHi: text('q-solution-hi'),
        } : null,
      };
      if (payload.seq === undefined) delete payload.seq;
      const saved = editingId
        ? await api(`/admin/questions/${encodeURIComponent(editingId)}`, { method: 'PUT', body: payload })
        : await api('/admin/questions', { method: 'POST', body: payload });
      panel.hidden = true;
      toast(editingId ? 'Question updated and marked unverified.' : 'Question created and marked unverified.');
      navigate(`/admin?search=${encodeURIComponent(saved.question.id)}`);
    } catch (err) { toast(err.message, 'err'); }
  });
  document.getElementById('import-all')?.addEventListener('click', async () => {
    try { const res = await api('/admin/import', { method: 'POST' }); toast(`Import complete: ${JSON.stringify(res.imported).slice(0, 120)}`); }
    catch (err) { toast(err.message, 'err'); }
  });
  document.getElementById('import-topic')?.addEventListener('click', async () => {
    const file = document.getElementById('import-file').value.trim();
    if (!file) { toast('Enter a bank path like cpp/patterns.json.', 'err'); return; }
    try { const res = await api('/admin/import-topic', { method: 'POST', body: { file } }); toast(`Imported: ${JSON.stringify(res.result).slice(0, 140)}`); }
    catch (err) { toast(err.message, 'err'); }
  });
  document.getElementById('admin-search')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = document.getElementById('admin-search-input').value.trim();
    navigate(value ? `/admin?search=${encodeURIComponent(value)}` : '/admin');
  });
}

/* ---------------- errors ---------------- */
function renderNotFound() {
  title('Not found');
  app.innerHTML = `<div class="view auth-wrap"><div class="auth-card center">
    <div class="eyebrow">404</div><h1>Page not found</h1>
    <p class="sub">That route does not exist in the trainer.</p>
    <a class="btn btn-primary" href="/" data-link>Back to home</a>
  </div></div>`;
}
function renderError(err) {
  console.error(err);
  title('Something went wrong');
  app.innerHTML = `<div class="view auth-wrap"><div class="auth-card center">
    <div class="eyebrow">Error</div><h1>Could not load this page</h1>
    <p class="sub">${esc(err.message || 'Unknown error')}</p>
    <div class="row" style="justify-content:center"><a class="btn btn-primary" href="/dashboard" data-link>Dashboard</a><button class="btn btn-ghost" onclick="location.reload()">Retry</button></div>
  </div></div>`;
}

/* ---------------- boot ---------------- */
document.addEventListener('click', (event) => {
  const link = event.target.closest('[data-link]');
  if (!link) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const href = link.getAttribute('href');
  if (!href || href.startsWith('http')) return;
  event.preventDefault();
  document.getElementById('main-nav')?.classList.remove('open');
  const hashIndex = href.indexOf('#');
  if (hashIndex >= 0) {
    const path = href.slice(0, hashIndex) || location.pathname;
    const target = href.slice(hashIndex);
    if (path === location.pathname) {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    history.pushState({}, '', `${path}${target}`);
    route();
    return;
  }
  navigate(href);
});
window.addEventListener('popstate', route);

(async function boot() {
  renderFooter();
  try { state.stats = await api('/stats'); } catch (_) {}
  await refreshSession();
  await route();
  setInterval(() => {
    if (state.dirty && state.editorQuestion && Date.now() - state.lastEditAt >= 60000 && Date.now() - state.lastSavedAt >= 60000) {
      saveDraft(true);
    }
  }, 10000);
})();
