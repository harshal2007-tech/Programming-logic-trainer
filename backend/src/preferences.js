'use strict';
/**
 * Account-scoped UI preferences. Audio is the first consumer: the browser keeps
 * an instant localStorage copy, while this table keeps the choice across
 * devices and after browser storage is cleared.
 */
const express = require('express');
const { db, ready } = require('./db');
const auth = require('./auth');

const router = express.Router();
router.use(auth.requireAuth);

function clamp(value, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(1, Math.max(0, number));
}

function prefsFor(userId) {
  const row = db.prepare('SELECT * FROM user_preferences WHERE user_id = ?').get(userId);
  return {
    muted: Boolean(row?.audio_muted),
    volume: row ? Number(row.audio_volume) : 0.55,
    musicEnabled: Boolean(row?.music_enabled),
    musicVolume: row ? Number(row.music_volume) : 0.16,
  };
}

router.get('/audio', async (req, res) => {
  await ready;
  res.json({ ok: true, preferences: prefsFor(req.user.id) });
});

router.put('/audio', async (req, res) => {
  await ready;
  const body = req.body || {};
  const current = prefsFor(req.user.id);
  const next = {
    muted: body.muted == null ? current.muted : Boolean(body.muted),
    volume: clamp(body.volume, current.volume),
    musicEnabled: body.musicEnabled == null ? current.musicEnabled : Boolean(body.musicEnabled),
    musicVolume: clamp(body.musicVolume, current.musicVolume),
  };
  db.prepare(`INSERT INTO user_preferences
    (user_id, audio_muted, audio_volume, music_enabled, music_volume, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      audio_muted = excluded.audio_muted,
      audio_volume = excluded.audio_volume,
      music_enabled = excluded.music_enabled,
      music_volume = excluded.music_volume,
      updated_at = excluded.updated_at`)
    .run(req.user.id, next.muted ? 1 : 0, next.volume, next.musicEnabled ? 1 : 0, next.musicVolume, Date.now());
  res.json({ ok: true, preferences: next });
});

module.exports = router;
