import { test } from 'node:test';
import assert from 'node:assert/strict';
import { couponCode, firstOrderId, noteLength, quantityOrDefault, type Order } from './solution';

const base: Order = { id: 'o-1', notes: null };

test('couponCode upper-cases or reports NONE', () => {
  assert.equal(couponCode({ ...base, coupon: 'save10' }), 'SAVE10');
  assert.equal(couponCode(base), 'NONE');
});

test('noteLength handles null notes', () => {
  assert.equal(noteLength({ ...base, notes: 'leave at door' }), 13);
  assert.equal(noteLength(base), 0);
});

test('quantityOrDefault keeps an explicit zero', () => {
  assert.equal(quantityOrDefault({ ...base, quantity: 4 }), 4);
  assert.equal(quantityOrDefault({ ...base, quantity: 0 }), 0);
  assert.equal(quantityOrDefault(base), 1);
});

test('firstOrderId handles an empty list', () => {
  assert.equal(firstOrderId([{ ...base, id: 'a' }, { ...base, id: 'b' }]), 'a');
  assert.equal(firstOrderId([]), 'none');
});
