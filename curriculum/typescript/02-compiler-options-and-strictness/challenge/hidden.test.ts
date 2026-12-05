import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageOf, describeError, firstLongWord } from './solution';

test('describeError reads Error messages', () => {
  assert.equal(describeError(new TypeError('bad type')), 'bad type');
});

test('describeError handles thrown strings and message-bearing objects', () => {
  assert.equal(describeError('plain string'), 'plain string');
  assert.equal(describeError({ message: 'from object', code: 7 }), 'from object');
});

test('describeError falls back for anything else', () => {
  assert.equal(describeError(42), 'Unknown error: 42');
  assert.equal(describeError(null), 'Unknown error: null');
  assert.equal(describeError(undefined), 'Unknown error: undefined');
  assert.equal(describeError({ message: 5 }), 'Unknown error: [object Object]');
});

test('firstLongWord returns the first word meeting the minimum length', () => {
  assert.equal(firstLongWord(['go', 'rust', 'typescript', 'nest'], 4), 'rust');
  assert.equal(firstLongWord(['a', 'bb'], 2), 'bb');
});

test('firstLongWord returns undefined when nothing matches', () => {
  assert.equal(firstLongWord(['a', 'b'], 3), undefined);
  assert.equal(firstLongWord([], 1), undefined);
});

test('averageOf computes the mean and returns undefined for empty input', () => {
  assert.equal(averageOf([2, 4, 9]), 5);
  assert.equal(averageOf([-1, 1]), 0);
  assert.equal(averageOf([]), undefined);
});
