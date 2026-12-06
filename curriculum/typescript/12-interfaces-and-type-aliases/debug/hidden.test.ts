import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeConfig, receipt, tally, withTag, type PaidOrder, type Settings } from './solution';

// Compile-time contract: a paid order's status is exactly 'paid'.
export function paidContract(order: PaidOrder) {
  // @ts-expect-error a PaidOrder cannot be refunded in place
  order.status = 'refunded';
}

test('receipt and config descriptions', () => {
  const order: PaidOrder = { id: 'o-7', status: 'paid', totalCents: 1999, paidAt: new Date('2024-05-01T10:00:00Z') };
  assert.equal(receipt(order), 'o-7 paid 2024-05-01: 19.99');
  assert.equal(describeConfig({ region: 'eu-west', retries: 3 }), 'eu-west (3 retries)');
});

test('tally counts every word', () => {
  assert.deepEqual(tally(['a', 'b', 'a', 'c', 'a']), { a: 3, b: 1, c: 1 });
  assert.deepEqual(tally([]), {});
});

test('withTag returns a new settings object and leaves the input alone', () => {
  const settings: Settings = { retries: 2, tags: ['eu'] };
  const tagged = withTag(settings, 'beta');
  assert.deepEqual(tagged, { retries: 2, tags: ['eu', 'beta'] });
  assert.deepEqual(settings, { retries: 2, tags: ['eu'] }, 'the input settings changed');
  assert.notEqual(tagged, settings);
});
