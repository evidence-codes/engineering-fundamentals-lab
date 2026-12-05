import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertUsableSecret, signBody, verifyBody, SIGNATURE_HEADER, TIMESTAMP_HEADER } from './signing.ts';

const secret = 'a'.repeat(40);

test('a signed body verifies', () => {
  const headers = signBody(secret, '{"x":1}', 1_700_000_000_000);
  assert.deepEqual(verifyBody(secret, '{"x":1}', headers[TIMESTAMP_HEADER], headers[SIGNATURE_HEADER], 1_700_000_000_500), { ok: true });
});

test('a modified body is rejected', () => {
  const headers = signBody(secret, '{"x":1}', 1_700_000_000_000);
  const result = verifyBody(secret, '{"x":2}', headers[TIMESTAMP_HEADER], headers[SIGNATURE_HEADER], 1_700_000_000_000);
  assert.equal(result.ok, false);
});

test('a different secret is rejected', () => {
  const headers = signBody(secret, 'body', 1_700_000_000_000);
  assert.equal(verifyBody('b'.repeat(40), 'body', headers[TIMESTAMP_HEADER], headers[SIGNATURE_HEADER], 1_700_000_000_000).ok, false);
});

test('stale requests are rejected (replay window)', () => {
  const headers = signBody(secret, 'body', 1_700_000_000_000);
  const result = verifyBody(secret, 'body', headers[TIMESTAMP_HEADER], headers[SIGNATURE_HEADER], 1_700_000_000_000 + 120_000);
  assert.deepEqual(result, { ok: false, reason: 'stale timestamp' });
});

test('missing and malformed headers are rejected', () => {
  assert.equal(verifyBody(secret, 'b', undefined, undefined).ok, false);
  assert.equal(verifyBody(secret, 'b', String(Date.now()), 'zz').ok, false);
});

test('weak or placeholder secrets are refused', () => {
  assert.throws(() => assertUsableSecret('short'));
  assert.throws(() => assertUsableSecret(undefined));
  assert.throws(() => assertUsableSecret('replace-with-a-long-random-secret-value-xx'));
  assert.equal(assertUsableSecret(secret), secret);
});
