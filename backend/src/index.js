'use strict';
/**
 * index.js — main server for Programming Logic Trainer v2.
 * Run: node backend/src/index.js   (also wired as `npm start`)
 */
require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const { db, ready } = require('./db');
const auth = require('./auth');
const { cleanupRateLimits } = require('./rateLimit');
const apiRouter = require('./api');
const arenaRouter = require('./arena');
const gameRouter = require('./game');
const dailyRouter = require('./daily');
const preferencesRouter = require('./preferences');
const executionSessions = require('./execution_sessions');
const { importAll } = require('./import');
const curriculum = require('./curriculum');

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.PLT_BIND_HOST || undefined;

app.disable('x-powered-by');
// Trust only the local TLS terminator by default. When the backend runs behind
// a hosting proxy (Vercel rewrite, Render, Railway, nginx), set
// PLT_TRUST_PROXY=1 so rate limits and req.ip see the real client address.
const trustProxy = process.env.PLT_TRUST_PROXY;
if (trustProxy === '1' || trustProxy === 'true') app.set('trust proxy', 1);
else if (trustProxy) app.set('trust proxy', trustProxy);
else app.set('trust proxy', 'loopback');

// Security headers (modest, app-level)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  // Monaco's AMD loader uses new Function(), so 'unsafe-eval' is required for
  // the local editor. Script origins, frames and objects remain locked down.
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; " +
    "form-action 'self'; script-src 'self' blob: 'unsafe-eval'; worker-src 'self' blob:; " +
    "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; " +
    "connect-src 'self'; media-src 'self'; manifest-src 'self'");
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Reject state-changing API requests that a browser explicitly marks as
// cross-site. SameSite=Lax already blocks the classic cookie-CSRF case; this is
// defence in depth and also covers browsers that send Origin but not cookies.
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const DEFAULT_ALLOWED_ORIGINS = [
  'https://programming-logic-trainer.vercel.app',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
];
const allowedOrigins = new Set(
  (process.env.PLT_ALLOWED_ORIGINS || DEFAULT_ALLOWED_ORIGINS.join(','))
    .split(',').map((value) => value.trim()).filter(Boolean)
);

/**
 * A browser request whose Origin host equals the host it was sent to is
 * same-origin. This keeps local dev/desktop ports working without weakening the
 * cross-site allowlist. x-forwarded-host is used only when a proxy supplies it.
 */
function isSameOriginRequest(req, origin) {
  try {
    const originHost = new URL(origin).host;
    const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const requestHost = forwardedHost || String(req.headers.host || '');
    return Boolean(originHost && requestHost && originHost === requestHost);
  } catch (_) {
    return false;
  }
}

app.use('/api', (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) return next();
  const site = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (site === 'cross-site') return res.status(403).json({ error: 'Cross-site request blocked' });
  const origin = req.headers.origin;
  if (!origin) return next(); // native clients and same-origin requests may omit it
  if (origin === 'null') {
    // A sandboxed document must not ride an existing cookie session.
    if (req.headers.cookie) return res.status(403).json({ error: 'Cross-site request blocked' });
    return next();
  }
  if (!allowedOrigins.has(origin) && !isSameOriginRequest(req, origin)) {
    return res.status(403).json({ error: 'Cross-site request blocked' });
  }
  next();
});

// Session middleware + API
app.use(express.json({ limit: '256kb' }));
app.use('/api', auth.sessionMiddleware);
// Arena is mounted before the general API router so its /rooms routes cannot
// collide with a future generic route. Every arena route requires auth.
app.use('/api/arena', arenaRouter);
// Programming Game Arena: solo and local pass-and-play games. Kept separate
// from the online room Arena above; every route requires auth.
app.use('/api/game', gameRouter);
app.use('/api/daily', dailyRouter);
app.use('/api/preferences', preferencesRouter);
app.use('/api', apiRouter);

// Retired v1 pages posted to the removed /api/login endpoint and then showed
// "Invalid username or password" for every attempt. Send old bookmarks to the
// current SPA so nobody can reach that stale form.
const LEGACY_REDIRECTS = {
  '/index.html': '/',
  '/login.html': '/login',
  '/dashboard.html': '/dashboard',
  '/topic.html': '/',
  '/question.html': '/',
};
for (const [route, target] of Object.entries(LEGACY_REDIRECTS)) {
  app.get(route, (req, res) => res.redirect(302, target));
}

// Static frontend (v2 pages live in frontend/v2)
const FRONTEND = path.join(__dirname, '../../frontend');
// Monaco editor served locally (bundled via npm) if present
const MONACO_DIR = path.join(__dirname, '../../node_modules/monaco-editor/min');
if (fs.existsSync(MONACO_DIR)) app.use('/monaco', express.static(MONACO_DIR));
app.use(express.static(FRONTEND, { index: false }));

// SPA-ish page routes
const sendPage = (page) => (req, res) => res.sendFile(path.join(FRONTEND, page));
app.get('/', sendPage('v2/index.html'));
app.get('/login', sendPage('v2/index.html'));
app.get('/register', sendPage('v2/index.html'));
app.get('/dashboard', sendPage('v2/index.html'));
app.get('/quiz', sendPage('v2/index.html'));
app.get('/arena', sendPage('v2/index.html'));
app.get('/arena/daily', sendPage('v2/index.html'));
app.get('/arena/daily/history', sendPage('v2/index.html'));
app.get('/arena/daily/:date', sendPage('v2/index.html'));
app.get('/arena/game/:sessionId', sendPage('v2/index.html'));
app.get('/arena/room/:roomId', sendPage('v2/index.html'));
app.get('/progress', sendPage('v2/index.html'));
app.get('/compare', sendPage('v2/index.html'));
app.get('/about', sendPage('v2/index.html'));
app.get('/l/:lang', sendPage('v2/index.html'));
app.get('/t/:topicId', sendPage('v2/index.html'));
app.get('/q/:questionId', sendPage('v2/index.html'));
app.get('/profile', sendPage('v2/index.html'));
app.get('/admin', sendPage('v2/index.html'));

// Public APK artifact download. The APK is a thin client that needs a reachable
// backend; see android/README.md. Keeping it behind an explicit route avoids
// exposing the rest of dist/.
const APK_FILES = {
  '/download/app-debug.apk': {
    file: path.join(__dirname, '../../dist/android/app-debug.apk'),
    name: 'programming-logic-trainer-emulator-debug.apk',
  },
  '/download/app-public-debug.apk': {
    file: path.join(__dirname, '../../dist/android/app-public-debug.apk'),
    name: 'programming-logic-trainer-public-debug.apk',
  },
  '/download/app-public-release.apk': {
    file: path.join(__dirname, '../../dist/android/app-public-release.apk'),
    name: 'programming-logic-trainer-public-release.apk',
  },
  // Expo/React Native client. This is a debug-keystore release build for
  // installation testing, not a production-signed Play Store artifact.
  '/download/expo-release.apk': {
    file: path.join(__dirname, '../../mobile/android/app/build/outputs/apk/release/app-release.apk'),
    name: 'programming-logic-trainer-expo-release.apk',
  },
  // Phone-ready LAN build. It embeds the laptop's current Wi-Fi API URL and is
  // arm64-v8a only; use it for a physical Android phone on the same network.
  '/download/expo-lan.apk': {
    file: path.join(__dirname, '../../mobile/dist/plt-expo-lan-release.apk'),
    name: 'programming-logic-trainer-expo-lan-release.apk',
  },
  '/download/expo-debug.apk': {
    file: path.join(__dirname, '../../mobile/android/app/build/outputs/apk/debug/app-debug.apk'),
    name: 'programming-logic-trainer-expo-debug.apk',
  },
};
for (const [route, artifact] of Object.entries(APK_FILES)) {
  app.get(route, (req, res) => {
    res.download(artifact.file, artifact.name, (err) => {
      if (err && !res.headersSent) res.status(404).json({ error: 'APK artifact not available' });
    });
  });
}

// Technical delivery report. Available as a download and inline for viewing.
const REPORT_FILE = path.join(__dirname, '../../dist/docs/Programming-Logic-Trainer-Technical-Report.pdf');
app.get('/download/technical-report.pdf', (req, res) => {
  res.download(REPORT_FILE, 'Programming-Logic-Trainer-Technical-Report.pdf', (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'Technical report not available' });
  });
});
app.get('/report', (req, res) => {
  res.setHeader('Content-Disposition', 'inline; filename="Programming-Logic-Trainer-Technical-Report.pdf"');
  res.sendFile(REPORT_FILE, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'Technical report not available' });
  });
});

// Delivery QR codes (static generated artifacts).
const QR_DIR = path.join(__dirname, '../../dist/qr');
if (fs.existsSync(QR_DIR)) app.use('/qr', express.static(QR_DIR, { fallthrough: true }));

// Health check
app.get('/api/health', (req, res) => {
  try {
    const row = db.prepare('SELECT COUNT(*) AS topics FROM topics').get();
    res.json({ ok: true, topics: row.topics, time: new Date().toISOString() });
  } catch (err) {
    res.status(503).json({ ok: false, error: 'Database unavailable' });
  }
});

// 404 for unknown API routes (before frontend catch-all)
app.use('/api', (req, res) => res.status(404).json({ error: 'Unknown API route' }));

// Central error handler — log internally, never leak stack to clients
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.stack || err.message);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Internal server error' });
});

(async () => {
  await ready; // ensure schema migrated before serving
  // A packaged desktop install starts with an empty writable database. Import
  // the bundled bank once so the app is usable without a separate seed step.
  try {
    const count = db.prepare('SELECT COUNT(*) AS n FROM questions').get().n;
    if (!count) {
      console.log('Fresh database: importing the bundled question bank...');
      const imported = importAll();
      console.log(`Question bank import: ${imported.files} topic files.`);
      const reportPath = path.join(__dirname, '../../data/bank/verification_report.json');
      if (fs.existsSync(reportPath)) {
        try {
          const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
          const setVerified = db.prepare('UPDATE questions SET verified = ? WHERE id = ?');
          let verified = 0;
          for (const entry of Object.values(report.files || {})) {
            for (const result of entry.results || []) {
              if (result.status === 'pass') { setVerified.run(1, result.id); verified += 1; }
            }
          }
          console.log(`Marked ${verified} questions verified from the bundled execution report.`);
        } catch (err) {
          console.error('Verification report import failed:', err.message);
        }
      }
      const variants = curriculum.seedVariants({ quiet: false });
      console.log(`Solution variants: ${variants.seeded} seeded.`);
    }
  } catch (err) {
    console.error('Question bank bootstrap failed:', err.message);
  }
  // Admin bootstrap from .env (development convenience, documented)
  const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  if (adminEmail && adminPassword) {
    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(adminEmail);
    if (!exists) {
      const adminHash = await auth.hashPasswordAsync(adminPassword);
      db.prepare('INSERT INTO users (id, email, username, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(crypto.randomUUID(), adminEmail, adminUsername, adminHash, 'admin', Date.now());
      console.log(`Admin account created: ${adminUsername} <${adminEmail}>`);
    }
  }
  auth.clearExpiredSessions();
  cleanupRateLimits();
  setInterval(() => {
    auth.clearExpiredSessions();
    cleanupRateLimits();
  }, 60 * 60 * 1000).unref();
  app.listen(PORT, HOST, () => {
    const hostLabel = HOST || 'localhost';
    console.log(`Programming Logic Trainer v2 running: http://${hostLabel}:${PORT}`);
  });
})();

// Log unhandled rejections but keep serving
process.on('unhandledRejection', (err) => console.error('Unhandled promise rejection:', err));

// Stop interactive sessions and their child processes on a normal shutdown.
// Without this, an IDE run that is waiting for input could outlive the server.
let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`Received ${signal}; stopping interactive sessions.`);
  try { executionSessions.shutdownAll(); } catch (err) { console.error('Session shutdown error:', err.message); }
  setTimeout(() => process.exit(0), 250).unref?.();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
