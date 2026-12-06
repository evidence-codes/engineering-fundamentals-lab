import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertOrder, hasNote, isOrder, validOrders, type Order } from './solution';

// Compile-time contracts. These functions are type-checked but never called.
// Inside a real guard the value is an Order, so comparing it with a number is a compile error.
export function guardContract(value: Order | number) {
  if (isOrder(value)) {
    // @ts-expect-error isOrder must be a type guard: inside `if (isOrder(value))`, value is an Order
    void (value === 5);
  }
}
export function assertionContract(value: Order | number) {
  assertOrder(value);
  // @ts-expect-error assertOrder must be an assertion function: after it returns, value is an Order
  void (value === 5);
}
export function noteContract(order: Order): string {
  return hasNote(order) ? order.note : '';
}

const valid: Order = { id: 'ord-1', amountCents: 1250, tags: ['gift'] };

test('isOrder accepts complete orders', () => {
  assert.equal(isOrder(valid), true);
  assert.equal(isOrder({ ...valid, tags: [], amountCents: 0 }), true);
  assert.equal(isOrder({ ...valid, note: 'leave at door' }), true);
  assert.equal(isOrder(JSON.parse('{"id":"x","amountCents":5,"tags":["a","b"],"extra":true}')), true);
});

test('isOrder rejects anything that would break code trusting the type', () => {
  const bad: unknown[] = [
    null, undefined, 'ord-1', 42, [], [valid],
    { amountCents: 1, tags: [] },
    { ...valid, id: '   ' },
    { ...valid, id: 7 },
    { ...valid, amountCents: '1250' },
    { ...valid, amountCents: 12.5 },
    { ...valid, amountCents: -1 },
    { ...valid, amountCents: Number.NaN },
    { ...valid, tags: 'gift' },
    { ...valid, tags: ['gift', 3] },
    { ...valid, note: null },
    { ...valid, note: 5 },
  ];
  for (const value of bad) assert.equal(isOrder(value), false, `should reject ${JSON.stringify(value)}`);
});

test('assertOrder throws a TypeError naming the first problem', () => {
  assert.doesNotThrow(() => assertOrder(valid));
  const cases: Array<[unknown, RegExp]> = [
    [null, /^Invalid order: expected an object$/],
    [[], /^Invalid order: expected an object$/],
    [{ ...valid, id: '' }, /^Invalid order: id must be a non-empty string$/],
    [{ ...valid, amountCents: 1.5 }, /^Invalid order: amountCents must be a non-negative integer$/],
    [{ ...valid, tags: [1] }, /^Invalid order: tags must be an array of strings$/],
    [{ ...valid, note: false }, /^Invalid order: note must be a string when present$/],
    [{ id: '', amountCents: -1 }, /^Invalid order: id must be a non-empty string$/],
  ];
  for (const [value, message] of cases) {
    assert.throws(() => assertOrder(value), (error: unknown) => error instanceof TypeError && message.test(error.message), `assertOrder(${JSON.stringify(value)})`);
  }
});

test('hasNote is true only for a non-blank note', () => {
  assert.equal(hasNote({ ...valid, note: 'ring twice' }), true);
  assert.equal(hasNote({ ...valid, note: '  ' }), false);
  assert.equal(hasNote(valid), false);
  assert.equal(noteContract({ ...valid, note: 'ring twice' }), 'ring twice');
});

test('validOrders keeps the orders and drops the rest', () => {
  const second = { ...valid, id: 'ord-2' };
  assert.deepEqual(validOrders([valid, { id: 'x' }, null, second, 'ord-3']), [valid, second]);
  assert.deepEqual(validOrders([]), []);
});
