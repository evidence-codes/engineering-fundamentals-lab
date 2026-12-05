import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstAndCount, minMax, parseCoordinate, sortedCopy } from './solution';

// Compile-time contracts.
const frozenWords: readonly string[] = Object.freeze(['a', 'b']);
const fromReadonly = firstAndCount(frozenWords);
const coordinate = parseCoordinate('1,2');
// @ts-expect-error the coordinate tuple is readonly
coordinate.push(3);

test('firstAndCount works on readonly arrays', () => {
  assert.deepEqual(fromReadonly, { first: 'a', count: 2 });
  assert.deepEqual(firstAndCount([]), { first: undefined, count: 0 });
});

test('sortedCopy sorts numerically without mutating', () => {
  const input = Object.freeze([10, 9, 100, -1]);
  assert.deepEqual(sortedCopy(input), [-1, 9, 10, 100]);
  assert.deepEqual(input, [10, 9, 100, -1]);
});

test('sortedCopy returns a new array', () => {
  const input = [3, 1, 2];
  const result = sortedCopy(input);
  assert.notEqual(result, input);
  assert.deepEqual(input, [3, 1, 2]);
});

test('minMax returns a tuple or undefined', () => {
  assert.deepEqual(minMax(Object.freeze([4, -2, 9, 0])), [-2, 9]);
  assert.deepEqual(minMax([5]), [5, 5]);
  assert.equal(minMax([]), undefined);
});

test('parseCoordinate parses valid pairs', () => {
  assert.deepEqual(parseCoordinate('6.5244,3.3792'), [6.5244, 3.3792]);
  assert.deepEqual(parseCoordinate(' -33.86 , 151.21 '), [-33.86, 151.21]);
  assert.deepEqual(parseCoordinate('90,-180'), [90, -180]);
});

test('parseCoordinate rejects malformed and out-of-range input', () => {
  for (const bad of ['1', '1,2,3', '91,0', '0,181', 'north,east', ',5', '']) {
    assert.throws(() => parseCoordinate(bad), RangeError, `expected a RangeError for ${JSON.stringify(bad)}`);
  }
});
