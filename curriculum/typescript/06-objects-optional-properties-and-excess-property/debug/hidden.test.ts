import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeProduct, rename, SAMPLE, withTag } from './solution';

test('SAMPLE and makeProduct create complete products', () => {
  assert.deepEqual(SAMPLE, { id: 'p1', name: 'Pen', price: 3 });
  assert.deepEqual(makeProduct('p2', 'Lamp', 20), { id: 'p2', name: 'Lamp', price: 20 });
});

test('rename returns a new product and leaves the original alone', () => {
  const original = { id: 'p1', name: 'Pen', price: 3 };
  const renamed = rename(original, 'Marker');
  assert.equal(renamed.name, 'Marker');
  assert.equal(original.name, 'Pen');
});

test('withTag does not change the original tags', () => {
  const original = { id: 'p1', name: 'Pen', price: 3, tags: ['office'] };
  const tagged = withTag(original, 'sale');
  assert.deepEqual(tagged.tags, ['office', 'sale']);
  assert.deepEqual(original.tags, ['office']);
});

test('withTag works for products without tags', () => {
  assert.deepEqual(withTag({ id: 'p1', name: 'Pen', price: 3 }, 'new').tags, ['new']);
});
