'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { executionEnv } = require('../../backend/src/executor');

test('learner execution environment is rooted in the workspace and excludes API secrets', () => {
  process.env.PLT_UNIT_TEST_SECRET = 'must-not-leak';
  try {
    const workspace = '/tmp/plt-unit-workspace';
    const env = executionEnv(workspace);
    assert.equal(env.PLT_UNIT_TEST_SECRET, undefined);
    assert.equal(env.PYTHONIOENCODING, 'utf-8');
    if (process.platform !== 'win32') {
      assert.equal(env.HOME, workspace);
      assert.equal(env.TMPDIR, workspace);
      assert.equal(env.TMP, workspace);
      assert.equal(env.TEMP, workspace);
    }
  } finally {
    delete process.env.PLT_UNIT_TEST_SECRET;
  }
});
