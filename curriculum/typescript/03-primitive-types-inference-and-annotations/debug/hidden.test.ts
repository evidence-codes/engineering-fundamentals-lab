import { test } from 'node:test';
import assert from 'node:assert/strict';
import { averageLatency, initialStatus, parsePort, type Status } from './solution';

test('parsePort trims and converts', () => {
  assert.equal(parsePort(' 8080 '), 8080);
  assert.equal(parsePort('1'), 1);
});

test('parsePort rejects values outside the contract', () => {
  for (const bad of ['0', '65536', 'http', '80.5', '']) {
    assert.throws(() => parsePort(bad), RangeError, `expected a RangeError for ${JSON.stringify(bad)}`);
  }
});

test('averageLatency averages numeric strings', () => {
  assert.equal(averageLatency(['10', '20']), 15);
  assert.equal(averageLatency(['12.5']), 12.5);
});

test('averageLatency of no samples is 0, not NaN', () => {
  assert.equal(averageLatency([]), 0);
});

test('initialStatus is idle', () => {
  const status: Status = initialStatus();
  assert.equal(status, 'idle');
});
