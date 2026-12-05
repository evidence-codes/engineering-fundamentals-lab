import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastItem, sortedNumbers, toPair, topScores } from './solution';

test('topScores returns the highest scores first', () => {
  assert.deepEqual(topScores([70, 95, 88, 100], 2), [100, 95]);
  assert.deepEqual(topScores([5], 3), [5]);
});

test('topScores does not reorder the caller\'s array', () => {
  const scores = [70, 95, 88, 100];
  topScores(scores, 2);
  assert.deepEqual(scores, [70, 95, 88, 100]);
});

test('sortedNumbers sorts numerically into a new array', () => {
  const values = [10, 9, 100, 1];
  assert.deepEqual(sortedNumbers(values), [1, 9, 10, 100]);
  assert.deepEqual(values, [10, 9, 100, 1]);
});

test('lastItem reads without removing', () => {
  const items = ['a', 'b', 'c'];
  assert.equal(lastItem(items), 'c');
  assert.deepEqual(items, ['a', 'b', 'c']);
  assert.equal(lastItem([]), undefined);
});

test('toPair builds a two-element tuple', () => {
  assert.deepEqual(toPair('apples=3'), ['apples', 3]);
});
