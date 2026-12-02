'use strict';
/**
 * rateLimit.js — small fixed-window limiter backed by SQLite so limits survive restarts.
 * Usage: rateLimit(key, limit, windowMs) -> {allowed: boolean, remaining}
 */
const { db } = require('./db');

function rateLimit(key, limit, windowMs, options = {}) {
  const now = Date.now();
  const windowStart = Math.floor(now / windowMs) * windowMs; // fixed window boundaries
  try {
    const row = db.prepare('SELECT count FROM rate_limit_hits WHERE key = ? AND window_start = ?').get(key, windowStart);
    const count = row ? row.count : 0;
    if (count >= limit) return { allowed: false, count };
    if (row) {
      db.prepare('UPDATE rate_limit_hits SET count = count + 1 WHERE key = ? AND window_start = ?').run(key, windowStart);
    } else {
      db.prepare('INSERT INTO rate_limit_hits (key, window_start, count) VALUES (?, ?, 1)').run(key, windowStart);
    }
    // Opportunistic cleanup of old windows for this key.
    db.prepare('DELETE FROM rate_limit_hits WHERE key = ? AND window_start < ?').run(key, windowStart);
    return { allowed: true, count: count + 1 };
  } catch (err) {
    // Authentication endpoints opt into fail-closed behaviour: if the limiter
    // cannot be read, refusing the attempt is safer than allowing unlimited
    // password guessing. Non-auth callers keep the availability-first default.
    console.error('rateLimit error:', err.message);
    if (options.failClosed) return { allowed: false, count: 0, error: true };
    return { allowed: true, count: 0 };
  }
}

const LIMITS = {
  executePerUser: () => ({ limit: 60, windowMs: 5 * 60 * 1000 }),     // 60 exec / 5 min
  completionPerUser: () => ({ limit: 180, windowMs: 60 * 1000 }),     // 180 completions / min
  aiPerUser: () => ({ limit: 25, windowMs: 10 * 60 * 1000 }),         // 25 AI msgs / 10 min
  loginPerIp: () => ({ limit: 15, windowMs: 15 * 60 * 1000 }),        // 15 login attempts / 15 min
};

/**
 * Remove old fixed-window rows. Per-key cleanup only runs when that key is used
 * again, so a long-lived deployment would otherwise retain abandoned keys.
 */
function cleanupRateLimits(maxAgeMs = 24 * 60 * 60 * 1000) {
  try {
    db.prepare('DELETE FROM rate_limit_hits WHERE window_start < ?').run(Date.now() - maxAgeMs);
  } catch (err) {
    console.error('rateLimit cleanup error:', err.message);
  }
}

module.exports = { rateLimit, LIMITS, cleanupRateLimits };
