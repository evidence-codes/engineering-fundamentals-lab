import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chargeAll, heldCents, refundReasons, statusLabel, type PaymentEvent } from './solution';

const events: PaymentEvent[] = [
  { type: 'captured', amountCents: 1000 },
  { type: 'refunded', amountCents: 250, reason: 'late' },
  { type: 'failed', code: 'expired_card' },
  { type: 'refunded', amountCents: 100, reason: 'damaged' },
];

test('chargeAll charges every amount by card', () => {
  assert.deepEqual(chargeAll([100, 250]), ['card:100', 'card:250']);
});

test('refundReasons lists the reasons of refunds', () => {
  assert.deepEqual(refundReasons(events), ['late', 'damaged']);
  assert.deepEqual(refundReasons([]), []);
});

test('heldCents subtracts refunds', () => {
  assert.equal(heldCents(events), 650);
});

test('statusLabel labels every status', () => {
  assert.equal(statusLabel('active'), 'Active');
  assert.equal(statusLabel('paused'), 'Paused');
  assert.equal(statusLabel('cancelled'), 'Cancelled');
});
