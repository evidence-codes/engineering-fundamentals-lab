import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyUpdate, changedKeys, DEFAULTS, type Settings } from './solution';

// Compile-time contract: unknown keys in an update literal are rejected.
// @ts-expect-error 'colour' is not a setting
const typo = () => applyUpdate(DEFAULTS, { colour: 'red' });
// @ts-expect-error notifications only has email and sms
const nestedTypo = () => applyUpdate(DEFAULTS, { notifications: { push: true } });
void typo; void nestedTypo;

function frozenSettings(): Settings {
  return Object.freeze({ ...DEFAULTS, notifications: Object.freeze({ ...DEFAULTS.notifications }) });
}

test('applies top-level updates', () => {
  assert.deepEqual(applyUpdate(DEFAULTS, { theme: 'dark', fontSize: 16 }), { theme: 'dark', fontSize: 16, notifications: { email: true, sms: false } });
});

test('merges nested notifications', () => {
  assert.deepEqual(applyUpdate(DEFAULTS, { notifications: { sms: true } }).notifications, { email: true, sms: true });
});

test('does not modify the current settings or share the nested object', () => {
  const current = frozenSettings();
  const next = applyUpdate(current, { notifications: { email: false } });
  assert.deepEqual(current.notifications, { email: true, sms: false });
  assert.notEqual(next.notifications, current.notifications);
  assert.notEqual(applyUpdate(current, {}).notifications, current.notifications);
});

test('undefined values keep the current setting', () => {
  assert.equal(applyUpdate(DEFAULTS, { theme: undefined }).theme, 'light');
});

test('validates fontSize', () => {
  for (const fontSize of [7, 73, 12.5, Number.NaN]) {
    assert.throws(() => applyUpdate(DEFAULTS, { fontSize }), RangeError, `fontSize ${fontSize} should be rejected`);
  }
  assert.equal(applyUpdate(DEFAULTS, { fontSize: 8 }).fontSize, 8);
});

test('changedKeys lists differing top-level keys in order', () => {
  assert.deepEqual(changedKeys(DEFAULTS, applyUpdate(DEFAULTS, { fontSize: 20, theme: 'dark' })), ['theme', 'fontSize']);
  assert.deepEqual(changedKeys(DEFAULTS, applyUpdate(DEFAULTS, { notifications: { sms: true } })), ['notifications']);
  assert.deepEqual(changedKeys(DEFAULTS, applyUpdate(DEFAULTS, {})), []);
});
