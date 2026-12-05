import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeList, normaliseId, withAudit, type AuditedRecord, type BaseRecord } from './solution';

// Compile-time contracts.
// @ts-expect-error a list must contain only strings or only numbers
const mixed = () => describeList(['a', 1]);
// @ts-expect-error an audited record has every property of both parts, so updatedBy is required
const missing: AuditedRecord = { id: '1', title: 'Plan', updatedAt: '2025-01-01T00:00:00.000Z' };
const full: AuditedRecord = { id: '1', title: 'Plan', updatedBy: 'ada', updatedAt: '2025-01-01T00:00:00.000Z' };
const title: string = full.title;
const by: string = full.updatedBy;
void mixed; void missing; void title; void by;

test('normaliseId accepts integers and non-blank strings', () => {
  assert.equal(normaliseId(42), '42');
  assert.equal(normaliseId(0), '0');
  assert.equal(normaliseId('  USR-7 '), 'usr-7');
  for (const bad of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => normaliseId(bad), RangeError, `normaliseId(${bad})`);
  }
  assert.throws(() => normaliseId('   '), TypeError);
});

test('describeList describes uniform lists', () => {
  assert.equal(describeList([]), 'empty list');
  assert.equal(describeList([1, 2, 3]), '3 numbers totalling 6');
  assert.equal(describeList([5]), '1 number totalling 5');
  assert.equal(describeList(['a', 'b']), '2 strings: a, b');
  assert.equal(describeList(['only']), '1 string: only');
  const readonlyNumbers: readonly number[] = Object.freeze([0, 0]);
  assert.equal(describeList(readonlyNumbers), '2 numbers totalling 0');
});

test('withAudit adds audit fields without changing the input', () => {
  const record: BaseRecord = Object.freeze({ id: 'r1', title: 'Budget' });
  const audited = withAudit(record, '  lin ', new Date('2025-03-04T05:06:07.000Z'));
  assert.deepEqual(audited, { id: 'r1', title: 'Budget', updatedBy: 'lin', updatedAt: '2025-03-04T05:06:07.000Z' });
  assert.deepEqual(record, { id: 'r1', title: 'Budget' });
  assert.throws(() => withAudit(record, '  ', new Date()), TypeError);
});

test('withAudit replaces audit fields already present on the input', () => {
  const previous = { id: 'r2', title: 'Old', updatedBy: 'eve', updatedAt: '2000-01-01T00:00:00.000Z' };
  const audited = withAudit(previous, 'ada', new Date('2025-01-01T00:00:00.000Z'));
  assert.equal(audited.updatedBy, 'ada');
  assert.equal(audited.updatedAt, '2025-01-01T00:00:00.000Z');
});
