import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findUserName, formatTotals, parsePercent } from './solution';

const users = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Lin' }];

test('findUserName returns the matching name', () => {
  assert.equal(findUserName(users, 2), 'Lin');
});

test('findUserName returns "unknown" for a missing id', () => {
  assert.equal(findUserName(users, 99), 'unknown');
  assert.equal(findUserName([], 1), 'unknown');
});

test('parsePercent parses valid percentages', () => {
  assert.equal(parsePercent('42%'), 42);
  assert.equal(parsePercent(' 12.5% '), 12.5);
});

test('parsePercent reports thrown strings as readable errors', () => {
  assert.deepEqual(parsePercent('forty'), { error: 'not a percentage: forty' });
});

test('formatTotals joins entries', () => {
  assert.equal(formatTotals({ apples: 3, pears: 0 }), 'apples=3, pears=0');
  assert.equal(formatTotals({}), '');
});
