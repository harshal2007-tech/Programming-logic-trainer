'use strict';

// Keep this test fast and deterministic: one worker, one waiting slot.
process.env.MAX_CONCURRENT_EXEC = '1';
process.env.MAX_QUEUE_EXEC = '1';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  executeOnce,
  isExecutionQueueFull,
  queueStats,
  ExecutionQueueFullError,
} = require('../../backend/src/executor');

function waitFor(predicate, timeoutMs = 8000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (predicate()) return resolve();
      if (Date.now() - started > timeoutMs) {
        return reject(new Error(`Timed out waiting for queue state: ${JSON.stringify(queueStats())}`));
      }
      setTimeout(tick, 10);
    };
    tick();
  });
}

test('the execution queue caps waiting work and releases its worker slot', async () => {
  const first = executeOnce('python', 'import time\ntime.sleep(1)\nprint("first")');
  await waitFor(() => queueStats().running === 1);

  const second = executeOnce('python', 'print("second")');
  await waitFor(() => queueStats().queued === 1);
  assert.equal(isExecutionQueueFull(), true);

  await assert.rejects(
    executeOnce('python', 'print("third")'),
    (err) => err instanceof ExecutionQueueFullError &&
      err.code === 'EXEC_QUEUE_FULL' &&
      err.status === 503
  );

  const [a, b] = await Promise.all([first, second]);
  assert.equal(a.status, 'success');
  assert.equal(a.stdout.trim(), 'first');
  assert.equal(b.status, 'success');
  assert.equal(b.stdout.trim(), 'second');
  assert.equal(queueStats().running, 0);
  assert.equal(queueStats().queued, 0);
});
