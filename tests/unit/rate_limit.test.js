'use strict';

// Isolated database so dropping the limiter table cannot affect real data.
const fs = require('fs');
const os = require('os');
const path = require('path');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'plt-rate-limit-unit-'));
process.env.PLT_DATA_DIR = dataDir;

const test = require('node:test');
const assert = require('node:assert/strict');

const { db, ready } = require('../../backend/src/db');
const { rateLimit } = require('../../backend/src/rateLimit');

test('limiter fails closed for auth callers and open for availability-first callers', async () => {
  await ready;
  db.exec('DROP TABLE rate_limit_hits');

  const originalError = console.error;
  console.error = () => {};
  try {
    const authResult = rateLimit('unit:fail-closed', 5, 60_000, { failClosed: true });
    assert.equal(authResult.allowed, false);
    assert.equal(authResult.error, true);

    const defaultResult = rateLimit('unit:fail-open', 5, 60_000);
    assert.equal(defaultResult.allowed, true);
  } finally {
    console.error = originalError;
  }
});
