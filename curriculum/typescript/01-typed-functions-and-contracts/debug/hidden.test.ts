import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyDiscount, averageRating, priceOf } from './solution';

test('averageRating averages ratings', () => {
  assert.equal(averageRating([4, 5, 3]), 4);
});

test('averageRating rejects an empty list instead of returning NaN', () => {
  assert.throws(() => averageRating([]), RangeError);
});

test('priceOf returns known prices and undefined for unknown SKUs', () => {
  const catalog = { pen: 250 };
  assert.equal(priceOf(catalog, 'pen'), 250);
  assert.equal(priceOf(catalog, 'missing'), undefined);
});

test('priceOf return type forces callers to handle a missing SKU', () => {
  // @ts-expect-error the result may be undefined, so it is not assignable to number
  const price: number = priceOf({ pen: 250 }, 'pen');
  assert.equal(price, 250);
});

test('applyDiscount treats percent as 0-100 and rounds to cents', () => {
  assert.equal(applyDiscount(200, 10), 180);
  assert.equal(applyDiscount(999, 15), 849);
  assert.equal(applyDiscount(500, 0), 500);
  assert.equal(applyDiscount(500, 100), 0);
});

test('applyDiscount rejects invalid percentages', () => {
  assert.throws(() => applyDiscount(100, 150), RangeError);
  assert.throws(() => applyDiscount(100, -5), RangeError);
});
