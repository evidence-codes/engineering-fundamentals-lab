import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseUser } from './solution';

test('accepts a valid user and trims the name', () => {
  assert.deepEqual(parseUser({ name: '  Ada ', age: 36 }), { name: 'Ada', age: 36 });
});

test('keeps a valid optional email', () => {
  assert.deepEqual(parseUser({ name: 'Lin', age: 29, email: 'lin@example.com' }), { name: 'Lin', age: 29, email: 'lin@example.com' });
});

test('rejects null, arrays and primitives with TypeError', () => {
  for (const bad of [null, [], 'Ada', 42, undefined]) assert.throws(() => parseUser(bad), TypeError, `input ${JSON.stringify(bad)}`);
});

test('rejects a missing or blank name', () => {
  assert.throws(() => parseUser({ age: 3 }), TypeError);
  assert.throws(() => parseUser({ name: '   ', age: 3 }), TypeError);
  assert.throws(() => parseUser({ name: 7, age: 3 }), TypeError);
});

test('rejects non-integer ages with TypeError', () => {
  for (const age of ['36', 36.5, Number.NaN, Number.POSITIVE_INFINITY, null]) assert.throws(() => parseUser({ name: 'Ada', age }), TypeError, `age ${String(age)}`);
});

test('rejects out-of-range ages with RangeError', () => {
  assert.throws(() => parseUser({ name: 'Ada', age: -1 }), RangeError);
  assert.throws(() => parseUser({ name: 'Ada', age: 151 }), RangeError);
  assert.equal(parseUser({ name: 'Old', age: 150 }).age, 150);
  assert.equal(parseUser({ name: 'New', age: 0 }).age, 0);
});

test('rejects an invalid email but allows it to be absent', () => {
  assert.throws(() => parseUser({ name: 'Ada', age: 3, email: 'nope' }), TypeError);
  assert.throws(() => parseUser({ name: 'Ada', age: 3, email: 12 }), TypeError);
  assert.equal(parseUser({ name: 'Ada', age: 3 }).email, undefined);
});
