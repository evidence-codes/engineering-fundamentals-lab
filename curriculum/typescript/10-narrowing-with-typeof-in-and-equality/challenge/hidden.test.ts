import { test } from 'node:test';
import assert from 'node:assert/strict';
import { area, formatSetting, kindOf, parseSetting, sameSetting, type Setting } from './solution';

test('kindOf tells null and arrays apart from other values', () => {
  assert.equal(kindOf(null), 'unset');
  assert.equal(kindOf([]), 'list');
  assert.equal(kindOf(['a']), 'list');
  assert.equal(kindOf(''), 'text');
  assert.equal(kindOf(0), 'number');
  assert.equal(kindOf(false), 'flag');
  assert.equal(kindOf(true), 'flag');
});

test('formatSetting formats falsy values instead of treating them as unset', () => {
  assert.equal(formatSetting(0), '0');
  assert.equal(formatSetting(2.5), '2.5');
  assert.equal(formatSetting(''), '""');
  assert.equal(formatSetting('dark'), '"dark"');
  assert.equal(formatSetting(false), 'off');
  assert.equal(formatSetting(true), 'on');
  assert.equal(formatSetting([]), '(empty)');
  assert.equal(formatSetting(['en', 'fr']), 'en, fr');
  assert.equal(formatSetting(null), 'unset');
});

test('parseSetting accepts exactly the setting shapes', () => {
  const accepted: Setting[] = ['', 'x', 0, -1.5, false, true, null, [], ['a', 'b']];
  for (const value of accepted) assert.deepEqual(parseSetting(value), value, `should accept ${JSON.stringify(value)}`);
  const rejected: unknown[] = [undefined, Number.NaN, Number.POSITIVE_INFINITY, {}, { length: 0 }, [1], ['a', 2], ['a', null], new Date(0), () => 'x'];
  for (const value of rejected) assert.equal(parseSetting(value), undefined, `should reject ${String(value)}`);
});

test('sameSetting compares lists by content', () => {
  assert.equal(sameSetting(['a', 'b'], ['a', 'b']), true);
  assert.equal(sameSetting([], []), true);
  assert.equal(sameSetting(['a'], ['a', 'b']), false);
  assert.equal(sameSetting(['a', 'b'], ['b', 'a']), false);
  assert.equal(sameSetting('a', ['a']), false);
  assert.equal(sameSetting(null, null), true);
  assert.equal(sameSetting(0, false), false);
  assert.equal(sameSetting('1', 1), false);
  assert.equal(sameSetting(3, 3), true);
});

test('area handles circles and rectangles', () => {
  assert.ok(Math.abs(area({ radius: 2 }) - 4 * Math.PI) < 1e-9);
  assert.equal(area({ width: 3, height: 4 }), 12);
  assert.equal(area({ width: 0, height: 4 }), 0);
  assert.equal(area({ radius: 0 }), 0);
});
