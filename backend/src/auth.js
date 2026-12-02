'use strict';
/**
 * auth.js — password hashing (Node crypto scrypt), session management (DB-backed),
 * HttpOnly session cookies, middleware.
 */
const crypto = require('crypto');
const { promisify } = require('util');
const { db } = require('./db');

const scryptAsync = promisify(crypto.scrypt);

const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MOBILE_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const COOKIE_NAME = 'plt_session';
const MOBILE_TOKEN_PREFIX = 'pltm_';

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  try {
    const parts = String(stored || '').split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const [, salt, expected] = parts;
    const actual = crypto.scryptSync(password, salt, 64).toString('hex');
    const a = Buffer.from(actual, 'hex');
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}

/**
 * Async variants used by the HTTP auth routes. scryptSync blocks the Node event
 * loop for every login/registration; on a busy server that is a denial-of-service
 * vector. The sync variants remain exported for one-off startup work and tests.
 */
async function hashPasswordAsync(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(String(password ?? ''), salt, 64);
  return `scrypt:${salt}:${derived.toString('hex')}`;
}

async function verifyPasswordAsync(password, stored) {
  try {
    const parts = String(stored || '').split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const [, salt, expected] = parts;
    const derived = await scryptAsync(String(password ?? ''), salt, 64);
    const a = Buffer.from(derived);
    const b = Buffer.from(expected, 'hex');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}

/**
 * Web session tokens are high-entropy bearer credentials. Store only their
 * SHA-256 digest so a database leak (or a process that can read the DB) cannot
 * replay live sessions. The raw token exists only in the HttpOnly cookie.
 */
function hashSessionToken(token) {
  return crypto.createHash('sha256').update(String(token || ''), 'utf8').digest('hex');
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  db.prepare('INSERT INTO sessions (token, token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?, ?)')
    .run(crypto.randomUUID(), hashSessionToken(token), userId, now, now + SESSION_TTL_MS);
  return token;
}

function destroySession(token) {
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashSessionToken(token));
}

function clearExpiredSessions() {
  const now = Date.now();
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
  db.prepare('DELETE FROM mobile_tokens WHERE expires_at < ?').run(now);
}

/** SHA-256 is enough here: the raw token already contains 256 bits of entropy. */
function hashMobileToken(token) {
  return crypto.createHash('sha256').update(String(token || ''), 'utf8').digest('hex');
}

/**
 * Create a bearer token for the native client. Only the hash is stored, so the
 * database cannot be replayed as a live credential. The raw token is returned
 * exactly once and never logged.
 */
function createMobileToken(userId, label) {
  const raw = MOBILE_TOKEN_PREFIX + crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const cleanLabel = String(label || '').trim().slice(0, 64) || 'mobile';
  db.prepare(
    `INSERT INTO mobile_tokens (id, user_id, token_hash, label, created_at, last_used_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, hashMobileToken(raw), cleanLabel, now, now, now + MOBILE_TOKEN_TTL_MS);
  return { token: raw, expiresAt: now + MOBILE_TOKEN_TTL_MS };
}

/** Look up a bearer token; returns the user row or null. Expired rows are removed. */
function findMobileToken(rawToken) {
  if (!rawToken || typeof rawToken !== 'string' || !rawToken.startsWith(MOBILE_TOKEN_PREFIX)) return null;
  const tokenHash = hashMobileToken(rawToken);
  const row = db.prepare(
    `SELECT t.id AS token_id, t.expires_at, t.last_used_at,
            u.id, u.username, u.email, u.role
     FROM mobile_tokens t JOIN users u ON u.id = t.user_id
     WHERE t.token_hash = ?`
  ).get(tokenHash);
  if (!row) return null;
  const now = Date.now();
  if (row.expires_at <= now) {
    db.prepare('DELETE FROM mobile_tokens WHERE id = ?').run(row.token_id);
    return null;
  }
  // Avoid a write on every single request while keeping last_used_at useful.
  if (!row.last_used_at || now - row.last_used_at > 60_000) {
    db.prepare('UPDATE mobile_tokens SET last_used_at = ? WHERE id = ?').run(now, row.token_id);
  }
  return { id: row.id, username: row.username, email: row.email, role: row.role };
}

function destroyMobileToken(rawToken) {
  if (!rawToken) return;
  db.prepare('DELETE FROM mobile_tokens WHERE token_hash = ?').run(hashMobileToken(rawToken));
}

function bearerToken(req) {
  const header = String(req.headers?.authorization || '');
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1].trim() : null;
}

/** Attach req.user from an HttpOnly session cookie or a mobile bearer token. */
function sessionMiddleware(req, res, next) {
  const cookies = parseCookies(req.headers.cookie || '');
  const token = cookies[COOKIE_NAME];
  req.sessionToken = token || null;
  req.user = null;
  req.mobileToken = null;
  if (token) {
    const row = db.prepare(
      `SELECT s.token_hash, s.expires_at, u.id, u.username, u.email, u.role
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    ).get(hashSessionToken(token));
    if (row && row.expires_at > Date.now()) {
      req.user = { id: row.id, username: row.username, email: row.email, role: row.role };
    } else if (row) {
      destroySession(token);
      res.removeHeader?.('Set-Cookie');
      res.clearCookie?.(COOKIE_NAME);
    }
  }
  if (!req.user) {
    const mobile = bearerToken(req);
    if (mobile) {
      req.mobileToken = mobile;
      const user = findMobileToken(mobile);
      if (user) req.user = user;
    }
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

function isSecureRequest(req) {
  if (process.env.NODE_ENV === 'production') return true;
  if (!req) return false;
  if (req.secure) return true;
  const forwarded = String(req.headers?.['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return forwarded === 'https';
}

function setSessionCookie(res, token, req) {
  const secure = isSecureRequest(req);
  res.setHeader('Set-Cookie',
    `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${secure ? '; Secure' : ''}`);
}

function clearSessionCookie(res, req) {
  const secure = isSecureRequest(req);
  res.setHeader('Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`);
}

function parseCookies(header) {
  const out = {};
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const raw = part.slice(idx + 1).trim();
      try {
        out[key] = decodeURIComponent(raw);
      } catch (_) {
        // A malformed percent escape must not throw out of session middleware.
        out[key] = raw;
      }
    }
  });
  return out;
}

module.exports = {
  hashPassword, verifyPassword, hashPasswordAsync, verifyPasswordAsync,
  hashSessionToken, createSession, destroySession,
  clearExpiredSessions, sessionMiddleware, requireAuth, requireAdmin,
  setSessionCookie, clearSessionCookie, COOKIE_NAME,
  createMobileToken, findMobileToken, destroyMobileToken, hashMobileToken,
  bearerToken, MOBILE_TOKEN_TTL_MS,
};
