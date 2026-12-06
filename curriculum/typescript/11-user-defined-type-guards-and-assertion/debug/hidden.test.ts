import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet, isUser, portOf, quantity } from './solution';

test('isUser checks every field of User', () => {
  assert.equal(isUser({ id: 'u1', name: 'Ada' }), true);
  assert.equal(isUser({ id: 'u1' }), false);
  assert.equal(isUser({ id: 'u1', name: 42 }), false);
  assert.equal(isUser({ id: 7, name: 'Ada' }), false);
  assert.equal(isUser(null), false);
});

test('greet never crashes on input that is not a user', () => {
  assert.equal(greet({ id: 'u1', name: 'Ada' }), 'Hello, ADA');
  assert.equal(greet({ id: 'u1' }), 'Hello, stranger');
  assert.equal(greet('Ada'), 'Hello, stranger');
});

test('portOf returns the port or throws', () => {
  assert.equal(portOf({ port: 8080 }), 8080);
  assert.equal(portOf({ port: 0 }), 0);
  assert.throws(() => portOf({}), /port is required/);
});

test('quantity handles numbers that are not positive', () => {
  assert.equal(quantity(3), 3);
  assert.equal(quantity(' 12 '), 12);
  assert.equal(quantity('none'), 0);
  assert.equal(quantity(0), 0);
  assert.equal(quantity(-3), 0);
});
