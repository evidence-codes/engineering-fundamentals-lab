import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeBackoff, loadConfig } from './solution';

test('numeric fields are returned as numbers', () => {
  assert.deepEqual(loadConfig('{"retries": 3, "delayMs": 500}'), { retries: 3, delayMs: 500 });
});

test('numeric strings are converted to numbers', () => {
  const config = loadConfig('{"retries": "2", "delayMs": "500"}');
  assert.equal(typeof config.retries, 'number');
  assert.equal(typeof config.delayMs, 'number');
  assert.deepEqual(config, { retries: 2, delayMs: 500 });
});

test('backoff doubles numerically for string input', () => {
  const config = loadConfig('{"retries": "2", "delayMs": "500"}');
  assert.equal(computeBackoff(config, 0), 500);
  assert.equal(computeBackoff(config, 3), 4000);
});

test('invalid values are rejected with TypeError', () => {
  assert.throws(() => loadConfig('{"retries": "many", "delayMs": 500}'), TypeError);
  assert.throws(() => loadConfig('{"retries": -1, "delayMs": 500}'), TypeError);
  assert.throws(() => loadConfig('{"retries": 1.5, "delayMs": 500}'), TypeError);
  assert.throws(() => loadConfig('{"retries": 1, "delayMs": 0}'), TypeError);
  assert.throws(() => loadConfig('{"retries": 1}'), TypeError);
  assert.throws(() => loadConfig('[1, 2]'), TypeError);
  assert.throws(() => loadConfig('null'), TypeError);
});
