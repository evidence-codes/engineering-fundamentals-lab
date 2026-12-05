import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRetryPolicy, DEFAULT_POLICY, totalDelay, type RetryMode } from './solution';

// Compile-time contract: these lines are type-checked with the rest of the file.
const defaultMode: RetryMode = DEFAULT_POLICY.mode;
// @ts-expect-error 'linear' is not a RetryMode
const invalid = () => createRetryPolicy(3, 'linear');
void invalid;

test('fixed mode repeats the base delay', () => {
  assert.deepEqual(createRetryPolicy(3, 'fixed'), { maxRetries: 3, mode: 'fixed', delays: [100, 100, 100] });
});

test('exponential mode doubles each delay', () => {
  assert.deepEqual(createRetryPolicy(4, 'exponential').delays, [100, 200, 400, 800]);
});

test('zero retries means no delays', () => {
  assert.deepEqual(createRetryPolicy(0, 'exponential').delays, []);
});

test('maxRetries must be an integer from 0 to 10', () => {
  for (const bad of [-1, 11, 2.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => createRetryPolicy(bad, 'fixed'), RangeError, `expected a RangeError for ${bad}`);
  }
  assert.equal(createRetryPolicy(10, 'fixed').delays.length, 10);
});

test('totalDelay sums the delays', () => {
  assert.equal(totalDelay(createRetryPolicy(3, 'exponential')), 700);
  assert.equal(totalDelay(createRetryPolicy(0, 'fixed')), 0);
});

test('DEFAULT_POLICY is three exponential retries with a narrow mode type', () => {
  assert.equal(defaultMode, 'exponential');
  assert.deepEqual(DEFAULT_POLICY, createRetryPolicy(3, 'exponential'));
});
