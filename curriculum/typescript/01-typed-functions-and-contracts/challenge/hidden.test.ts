import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTotals, subtotal, type LineItem, type Totals } from './solution';

const items: LineItem[] = [
  { sku: 'pen', unitCents: 250, quantity: 4 },
  { sku: 'pad', unitCents: 1299, quantity: 1 },
];

test('subtotal sums unit price times quantity', () => {
  assert.equal(subtotal(items), 2299);
  assert.equal(subtotal([]), 0);
});

test('totals without options apply no discount or tax', () => {
  assert.deepEqual(calculateTotals(items), { subtotal: 2299, discount: 0, tax: 0, total: 2299 });
  assert.deepEqual(calculateTotals(items, {}), { subtotal: 2299, discount: 0, tax: 0, total: 2299 });
});

test('discount is applied before tax and each component is rounded', () => {
  // discount = round(2299 * 0.1) = 230; tax = round(2069 * 0.2) = 414
  assert.deepEqual(calculateTotals(items, { discountPercent: 10, taxPercent: 20 }), { subtotal: 2299, discount: 230, tax: 414, total: 2483 });
  assert.deepEqual(calculateTotals(items, { taxPercent: 8 }), { subtotal: 2299, discount: 0, tax: 184, total: 2483 });
});

test('boundary percentages 0 and 100 are accepted', () => {
  assert.equal(calculateTotals(items, { discountPercent: 100, taxPercent: 50 }).total, 0);
  assert.equal(calculateTotals([], { discountPercent: 0 }).total, 0);
});

test('rejects invalid line items with RangeError', () => {
  assert.throws(() => subtotal([{ sku: 'x', unitCents: -1, quantity: 1 }]), RangeError);
  assert.throws(() => subtotal([{ sku: 'x', unitCents: 1.5, quantity: 1 }]), RangeError);
  assert.throws(() => subtotal([{ sku: 'x', unitCents: 100, quantity: 0 }]), RangeError);
  assert.throws(() => subtotal([{ sku: 'x', unitCents: 100, quantity: 2.5 }]), RangeError);
  assert.throws(() => calculateTotals([{ sku: 'x', unitCents: Number.NaN, quantity: 1 }]), RangeError);
});

test('rejects out-of-range or non-finite percentages with RangeError', () => {
  for (const bad of [-1, 101, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => calculateTotals(items, { discountPercent: bad }), RangeError, `discount ${bad}`);
    assert.throws(() => calculateTotals(items, { taxPercent: bad }), RangeError, `tax ${bad}`);
  }
});

test('signatures reject wrongly typed calls at compile time', () => {
  // Each directive below fails compilation if the call is (wrongly) accepted.
  // @ts-expect-error quantity must be a number
  assert.throws(() => subtotal([{ sku: 'x', unitCents: 1, quantity: '2' }]));
  // @ts-expect-error percentages are numbers, not strings
  assert.throws(() => calculateTotals(items, { discountPercent: '10' }));
  // @ts-expect-error unknown option names are rejected
  calculateTotals(items, { discount: 10 });
  const totals: Totals = calculateTotals(items);
  assert.equal(typeof totals.total, 'number');
});
