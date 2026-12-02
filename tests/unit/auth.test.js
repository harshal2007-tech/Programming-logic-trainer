'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { hashPassword, verifyPassword, hashMobileToken, bearerToken } = require('../../backend/src/auth');

test('scrypt hashes are salted and verify only the original password', () => {
  const a = hashPassword('CorrectHorseBatteryStaple');
  const b = hashPassword('CorrectHorseBatteryStaple');
  assert.notEqual(a, b);
  assert.match(a, /^scrypt:[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.equal(verifyPassword('CorrectHorseBatteryStaple', a), true);
  assert.equal(verifyPassword('wrong-password', a), false);
  assert.equal(verifyPassword('CorrectHorseBatteryStaple', b), true);
});

test('malformed or empty stored hashes fail closed', () => {
  assert.equal(verifyPassword('x', ''), false);
  assert.equal(verifyPassword('x', null), false);
  assert.equal(verifyPassword('x', 'scrypt:not-hex:not-hex'), false);
  assert.equal(verifyPassword('x', 'plain:text'), false);
  assert.equal(verifyPassword('', hashPassword('')), true);
});

test('mobile bearer tokens are stored as deterministic SHA-256 hashes', () => {
  const raw = 'pltm_0123456789abcdef';
  assert.match(hashMobileToken(raw), /^[0-9a-f]{64}$/);
  assert.equal(hashMobileToken(raw), hashMobileToken(raw));
  assert.notEqual(hashMobileToken(raw), hashMobileToken(`${raw}x`));
  assert.notEqual(hashMobileToken(raw), raw);
});

test('Authorization header parsing accepts only the Bearer scheme', () => {
  assert.equal(bearerToken({ headers: { authorization: 'Bearer abc123' } }), 'abc123');
  assert.equal(bearerToken({ headers: { authorization: 'bearer   spaced ' } }), 'spaced');
  assert.equal(bearerToken({ headers: { authorization: 'Basic abc123' } }), null);
  assert.equal(bearerToken({ headers: { authorization: 'Bearer' } }), null);
  assert.equal(bearerToken({ headers: {} }), null);
});
