import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newDraft, normaliseTags, withOverrides, type Settings } from './solution';

test('normaliseTags accepts a string or an array', () => {
  assert.deepEqual(normaliseTags(' Rust, GO ,,ts '), ['rust', 'go', 'ts']);
  assert.deepEqual(normaliseTags(['A', ' b ', '']), ['a', 'b']);
  assert.deepEqual(normaliseTags(''), []);
});

test('newDraft creates a draft order', () => {
  const draft = newDraft('o-1');
  assert.deepEqual(draft, { id: 'o-1', status: 'draft', total: 0 });
  const status: 'draft' = draft.status;
  assert.equal(status, 'draft');
});

test('withOverrides applies defined overrides and reports them', () => {
  const defaults: Settings = Object.freeze({ retries: 3, timeoutMs: 1000, verbose: false });
  assert.deepEqual(withOverrides(defaults, { retries: 5, verbose: true }), {
    retries: 5, timeoutMs: 1000, verbose: true, overridden: ['retries', 'verbose'],
  });
  assert.deepEqual(withOverrides(defaults, { retries: 0 }), {
    retries: 0, timeoutMs: 1000, verbose: false, overridden: ['retries'],
  });
  assert.deepEqual(defaults, { retries: 3, timeoutMs: 1000, verbose: false });
});

test('an undefined override changes nothing', () => {
  const defaults: Settings = { retries: 3, timeoutMs: 1000, verbose: false };
  assert.deepEqual(withOverrides(defaults, { verbose: undefined, timeoutMs: 50 }), {
    retries: 3, timeoutMs: 50, verbose: false, overridden: ['timeoutMs'],
  });
});
