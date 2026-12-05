import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayName, findCity, parseOptionalInt, retryCount, type User } from './solution';

// Compile-time contract: the result of findCity may be undefined, so it is not a plain string.
const users = new Map<string, User>();
// @ts-expect-error findCity can return undefined
const mustNarrow: string = findCity(users, 'x');
void mustNarrow;

test('displayName prefers a non-blank trimmed name', () => {
  assert.equal(displayName({ id: '1', name: '  Ada ', email: 'ada@example.com' }), 'Ada');
});

test('displayName falls back to the email local part, then Anonymous', () => {
  assert.equal(displayName({ id: '1', name: null, email: 'grace@example.com' }), 'grace');
  assert.equal(displayName({ id: '1', name: '   ', email: 'linus@example.com' }), 'linus');
  assert.equal(displayName({ id: '1' }), 'Anonymous');
  assert.equal(displayName({ id: '1', email: '@example.com' }), 'Anonymous');
});

test('retryCount keeps an explicit zero', () => {
  assert.equal(retryCount({ retries: 0 }), 0);
  assert.equal(retryCount({ retries: 5 }), 5);
  assert.equal(retryCount({}), 3);
});

test('findCity follows the optional chain', () => {
  const map = new Map<string, User>([
    ['a', { id: 'a', address: { city: 'Lagos' } }],
    ['b', { id: 'b', address: {} }],
    ['c', { id: 'c' }],
    ['d', { id: 'd', address: { city: null } }],
  ]);
  assert.equal(findCity(map, 'a'), 'Lagos');
  assert.equal(findCity(map, 'b'), undefined);
  assert.equal(findCity(map, 'c'), undefined);
  assert.equal(findCity(map, 'd'), undefined);
  assert.equal(findCity(map, 'missing'), undefined);
});

test('parseOptionalInt distinguishes absent, valid and invalid', () => {
  assert.equal(parseOptionalInt(undefined), undefined);
  assert.equal(parseOptionalInt('   '), undefined);
  assert.equal(parseOptionalInt(' 42 '), 42);
  assert.equal(parseOptionalInt('0'), 0);
  assert.equal(parseOptionalInt('-7'), -7);
  for (const bad of ['12a', '1.5', 'abc']) {
    assert.throws(() => parseOptionalInt(bad), RangeError, `expected a RangeError for ${bad}`);
  }
});
