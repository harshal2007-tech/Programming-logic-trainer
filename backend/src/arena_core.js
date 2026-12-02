'use strict';
/**
 * Pure Arena rules. No database, no HTTP, no clock of its own: callers pass
 * timestamps. This makes scoring and winner logic directly unit-testable.
 */

const SPEED_BONUS_RATE = 0.2; // at most 20% of the round's base points
const MAX_SPEED_BONUS_RATE = 0.2;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** Fraction of the round still remaining, clamped to [0, 1]. */
function remainingFraction(startedAt, deadlineAt, submittedAt) {
  const start = Number(startedAt);
  const deadline = Number(deadlineAt);
  const at = Number(submittedAt);
  if (!Number.isFinite(start) || !Number.isFinite(deadline) || deadline <= start) return 0;
  return clamp((deadline - at) / (deadline - start), 0, 1);
}

/**
 * Speed bonus is only ever called for a fully correct answer. It is a small,
 * bounded reward: never more than 20% of the round's base points.
 */
function speedBonus(basePoints, startedAt, deadlineAt, submittedAt) {
  const base = Math.max(0, Number(basePoints) || 0);
  if (base === 0) return 0;
  const fraction = remainingFraction(startedAt, deadlineAt, submittedAt);
  return Math.round(base * MAX_SPEED_BONUS_RATE * fraction);
}

function choiceScore({ correct, basePoints, startedAt, deadlineAt, submittedAt }) {
  const base = Math.max(0, Number(basePoints) || 0);
  if (!correct) return { points: 0, speedBonus: 0, total: 0, correct: false };
  const bonus = speedBonus(base, startedAt, deadlineAt, submittedAt);
  return { points: base, speedBonus: bonus, total: base + bonus, correct: true };
}

/**
 * Partial credit is proportional to passed tests. The speed bonus is reserved
 * for an accepted (all tests passed) submission, because a partially correct
 * answer must not be rewarded for speed.
 */
function codeScore({ passed, total, basePoints, accepted, startedAt, deadlineAt, submittedAt }) {
  const base = Math.max(0, Number(basePoints) || 0);
  const totalTests = Math.max(0, Number(total) || 0);
  const passedTests = clamp(Number(passed) || 0, 0, totalTests);
  const points = totalTests > 0 ? Math.round((base * passedTests) / totalTests) : 0;
  const bonus = accepted ? speedBonus(base, startedAt, deadlineAt, submittedAt) : 0;
  return {
    points,
    speedBonus: bonus,
    total: points + bonus,
    correct: Boolean(accepted),
    passed: passedTests,
    totalTests,
  };
}

/**
 * Completion time is measured from the room start to the player's last action.
 * A player who never finishes is measured at the room finish time, so a
 * disconnect cannot produce an artificially fast time.
 */
function completionMs(player, startedAt, finishedAt) {
  const start = Number(startedAt) || 0;
  const end = player.completedAt ? Number(player.completedAt) : Number(finishedAt) || 0;
  return Math.max(0, end - start);
}

/**
 * Sort by score descending, then completion time ascending. Equal score AND
 * equal time is a genuine tie; both players are winners.
 */
function computeLeaderboard({ players, startedAt, finishedAt }) {
  const rows = (players || []).map((player) => ({
    userId: player.userId,
    username: player.username,
    score: Number(player.score) || 0,
    correctCount: Number(player.correctCount) || 0,
    completionMs: completionMs(player, startedAt, finishedAt),
    completedAt: player.completedAt || null,
    isHost: Boolean(player.isHost),
  }));
  rows.sort((a, b) => (
    b.score - a.score ||
    a.completionMs - b.completionMs ||
    String(a.username).localeCompare(String(b.username))
  ));

  const top = rows[0] || null;
  const winners = top
    ? rows.filter((row) => row.score === top.score && row.completionMs === top.completionMs)
    : [];
  let previous = null;
  let rank = 0;
  rows.forEach((row, index) => {
    if (!previous || row.score !== previous.score || row.completionMs !== previous.completionMs) rank = index + 1;
    row.rank = rank;
    row.winner = winners.includes(row);
    previous = row;
  });

  return {
    rows,
    winners,
    tie: winners.length > 1,
    topScore: top ? top.score : 0,
    maxScore: rows.length ? Math.max(...rows.map((row) => row.score)) : 0,
  };
}

/** Mask hidden test data in any stored or returned case list. */
function publicCases(results) {
  return (results || []).map((result) => ({
    pass: Boolean(result.pass),
    status: result.status,
    input: result.hidden ? null : result.input,
    expected: result.hidden ? null : result.expected,
    actual: result.hidden ? null : String(result.actual || '').slice(0, 4000),
    hidden: Boolean(result.hidden),
    runtimeError: Boolean(result.runtimeError),
    memoryExceeded: Boolean(result.memoryExceeded),
    outputLimit: Boolean(result.outputLimit),
    timedOut: Boolean(result.timedOut),
  }));
}

function normalizeRoomCode(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

module.exports = {
  SPEED_BONUS_RATE, MAX_SPEED_BONUS_RATE, clamp, remainingFraction, speedBonus,
  choiceScore, codeScore, completionMs, computeLeaderboard, publicCases, normalizeRoomCode,
};
