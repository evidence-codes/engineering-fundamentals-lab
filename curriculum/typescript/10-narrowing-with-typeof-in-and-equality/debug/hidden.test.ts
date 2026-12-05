import { test } from 'node:test';
import assert from 'node:assert/strict';
import { displayName, itemCount, parsePercent, timeoutMs } from './solution';

test('timeoutMs keeps 0 and defaults only undefined', () => {
  assert.equal(timeoutMs(undefined), 5000);
  assert.equal(timeoutMs(0), 0);
  assert.equal(timeoutMs(250), 250);
});

test('displayName uses whichever field the owner has', () => {
  assert.equal(displayName({ name: 'Ada' }), 'Ada');
  assert.equal(displayName({ email: 'ops@example.test' }), 'ops@example.test');
  assert.equal(displayName({ name: '' }), '');
});

test('itemCount distinguishes lists, strings and null', () => {
  assert.equal(itemCount(['a', 'b', 'c']), 3);
  assert.equal(itemCount([]), 0);
  assert.equal(itemCount('solo'), 1);
  assert.equal(itemCount(''), 1);
  assert.equal(itemCount(null), 0);
});

test('parsePercent rejects values that are not percentages', () => {
  assert.equal(parsePercent(0), 0);
  assert.equal(parsePercent(100), 100);
  assert.equal(parsePercent(' 12.5 '), 12.5);
  assert.equal(parsePercent('ten'), undefined);
  assert.equal(parsePercent(Number.NaN), undefined);
  assert.equal(parsePercent(101), undefined);
  assert.equal(parsePercent(-1), undefined);
});
