'use strict';
/**
 * Small read-only load check for the deployed/local API.
 * This is NOT an execution stress test; it measures the content/health paths
 * that every dashboard load depends on.
 *
 * Run: node tests/load_read_api.js [requests] [concurrency]
 */
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const TOTAL = Math.max(1, parseInt(process.argv[2] || '200', 10));
const CONCURRENCY = Math.max(1, parseInt(process.argv[3] || '20', 10));

const paths = ['/api/health', '/api/stats', '/api/languages'];
const durations = [];
let failures = 0;

async function one(index) {
  const started = performance.now();
  try {
    const res = await fetch(BASE + paths[index % paths.length], { signal: AbortSignal.timeout(15000) });
    const body = await res.arrayBuffer();
    if (!res.ok || body.byteLength === 0) throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    failures++;
    console.error('request failed:', err.message);
  } finally {
    durations.push(performance.now() - started);
  }
}

(async () => {
  const started = performance.now();
  let next = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (next < TOTAL) await one(next++);
  }));
  const elapsed = performance.now() - started;
  const sorted = durations.slice().sort((a, b) => a - b);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * p))] || 0;
  const summary = {
    ok: failures === 0,
    base: BASE,
    requests: TOTAL,
    concurrency: CONCURRENCY,
    failures,
    elapsedMs: Math.round(elapsed),
    requestsPerSecond: Number((TOTAL / (elapsed / 1000)).toFixed(1)),
    p50Ms: Number(pct(0.50).toFixed(1)),
    p95Ms: Number(pct(0.95).toFixed(1)),
    maxMs: Number(Math.max(...durations).toFixed(1)),
  };
  console.log(JSON.stringify(summary, null, 2));
  if (failures) process.exit(1);
})().catch((err) => { console.error(err.stack || err.message); process.exit(1); });
