import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBlank, nonBlank, pad, padAll, toNumbers } from './solution';

test('toNumbers parses every text in base 10', () => {
  assert.deepEqual(toNumbers(['10', '10', '10', '7']), [10, 10, 10, 7]);
  assert.deepEqual(toNumbers(['0', '42', '-3']), [0, 42, -3]);
  assert.deepEqual(toNumbers([]), []);
});

test('padAll right-aligns strings and numbers', () => {
  assert.deepEqual(padAll(['ab', 7, 'xyz', 1234], 4), ['  ab', '   7', ' xyz', '1234']);
  assert.equal(pad('x', 3), '  x');
  assert.equal(pad(5, 2), ' 5');
});

test('nonBlank keeps names with visible characters', () => {
  assert.deepEqual(nonBlank(['ada', '', '  ', 'lin', '\t\n', ' b ']), ['ada', 'lin', ' b ']);
  assert.equal(isBlank('   '), true);
  assert.equal(isBlank(' x '), false);
});
