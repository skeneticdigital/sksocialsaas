const test = require('node:test');
const assert = require('node:assert/strict');
const { signAccessToken, verifyAccessToken, generateSecureToken, hashToken } = require('../src/utils/tokens');

test('JWT sign and verify round-trip works', () => {
  const token = signAccessToken({ id: 42, email: 'founder@skeneticdigital.com', role: 'customer' });
  const payload = verifyAccessToken(token);
  assert.equal(payload.sub, 42);
  assert.equal(payload.email, 'founder@skeneticdigital.com');
  assert.equal(payload.role, 'customer');
});

test('Secure token generation and SHA-256 hashing are deterministic', () => {
  const raw = generateSecureToken(16);
  assert.equal(raw.length, 32);
  assert.equal(hashToken(raw), hashToken(raw));
  assert.notEqual(hashToken(raw), raw);
});
