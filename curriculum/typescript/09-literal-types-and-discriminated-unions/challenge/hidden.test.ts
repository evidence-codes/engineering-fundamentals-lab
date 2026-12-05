import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertNever, balance, CURRENCIES, describe, parseCurrency, type Currency, type PaymentEvent } from './solution';

// Compile-time contracts.
// @ts-expect-error only EUR, USD and GBP are currencies
const yen: Currency = 'JPY';
// @ts-expect-error a refund needs a reason
const noReason: PaymentEvent = { type: 'refunded', amountCents: 5 };
// @ts-expect-error failure codes are a fixed set
const unknownCode: PaymentEvent = { type: 'failed', code: 'stolen' };
// @ts-expect-error a failure has no amount
const failedAmount = (event: PaymentEvent) => event.type === 'failed' && event.amountCents;
const reasonOf = (event: PaymentEvent): string | undefined => (event.type === 'refunded' ? event.reason : undefined);
const parsed: Currency | undefined = parseCurrency('eur');
void yen; void noReason; void unknownCode; void failedAmount; void reasonOf; void parsed;

test('parseCurrency accepts known currencies in any case', () => {
  assert.deepEqual([...CURRENCIES], ['EUR', 'USD', 'GBP']);
  assert.equal(parseCurrency(' usd '), 'USD');
  assert.equal(parseCurrency('GBP'), 'GBP');
  assert.equal(parseCurrency('jpy'), undefined);
  assert.equal(parseCurrency(''), undefined);
});

test('balance counts captures and refunds only', () => {
  const events: PaymentEvent[] = [
    { type: 'authorised', amountCents: 5000 },
    { type: 'captured', amountCents: 5000 },
    { type: 'refunded', amountCents: 1200, reason: 'damaged' },
    { type: 'failed', code: 'card_declined' },
    { type: 'captured', amountCents: 300 },
  ];
  assert.equal(balance(events), 4100);
  assert.equal(balance([]), 0);
});

test('describe formats every kind of event', () => {
  assert.equal(describe({ type: 'authorised', amountCents: 500 }), 'authorised 5.00');
  assert.equal(describe({ type: 'captured', amountCents: 1250 }), 'captured 12.50');
  assert.equal(describe({ type: 'refunded', amountCents: 300, reason: 'damaged' }), 'refunded 3.00 (damaged)');
  assert.equal(describe({ type: 'failed', code: 'card_declined' }), 'failed: card declined');
  assert.equal(describe({ type: 'failed', code: 'insufficient_funds' }), 'failed: insufficient funds');
});

test('assertNever throws for values that should not exist', () => {
  assert.throws(() => assertNever({ type: 'disputed' } as never), /unexpected value/);
});
