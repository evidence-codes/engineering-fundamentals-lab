import { test } from 'node:test';
import assert from 'node:assert/strict';
import { can, displayName, makeFormatter, mergeHeaders, type Admin, type Formatter, type Headers, type User } from './solution';

const created = new Date('2024-01-01T00:00:00Z');
const ada: User = { id: 'u1', createdAt: created, email: 'ada@example.test', displayName: 'Ada' };
const lin: User = { id: 'u2', createdAt: created, email: 'lin@example.test' };
const root: Admin = { id: 'a1', createdAt: created, email: 'root@example.test', permissions: ['read', 'write'] };

// Compile-time contracts. These functions are type-checked but never called.
export function entityContracts(user: User, admin: Admin) {
  // @ts-expect-error an entity's id cannot be reassigned
  user.id = 'other';
  // @ts-expect-error permissions are a fixed set: read, write, delete
  const bad: Admin = { id: 'a2', createdAt: created, email: 'x@example.test', permissions: ['root'] };
  // @ts-expect-error an admin's permission list cannot be changed in place
  admin.permissions.push('delete');
  // @ts-expect-error header values are strings
  const headers: Headers = { 'x-retry': 3 };
  void bad; void headers;
}
export function formatterContract(format: Formatter, user: User): string {
  return `${format.label} ${format(user)}`;
}

test('displayName falls back to the email name', () => {
  assert.equal(displayName(ada), 'Ada');
  assert.equal(displayName(lin), 'lin');
  assert.equal(displayName({ ...lin, displayName: '   ' }), 'lin');
});

test('can: admins have their listed permissions, users can only read', () => {
  assert.equal(can(root, 'write'), true);
  assert.equal(can(root, 'delete'), false);
  assert.equal(can(ada, 'read'), true);
  assert.equal(can(ada, 'write'), false);
  assert.equal(can({ ...root, permissions: [] }, 'read'), false);
});

test('makeFormatter returns a callable function with a label', () => {
  const format = makeFormatter('Owner');
  assert.equal(typeof format, 'function');
  assert.equal(format.label, 'Owner');
  assert.equal(format(ada), 'Owner: Ada');
  assert.equal(formatterContract(format, lin), 'Owner Owner: lin');
});

test('mergeHeaders lower-cases names and lets later sets win', () => {
  const defaults: Headers = { Accept: 'application/json', 'X-Client': 'lab' };
  const merged = mergeHeaders(defaults, { accept: 'text/plain' }, { 'X-Trace': 'abc' });
  assert.deepEqual(merged, { accept: 'text/plain', 'x-client': 'lab', 'x-trace': 'abc' });
  assert.deepEqual(defaults, { Accept: 'application/json', 'X-Client': 'lab' }, 'inputs are not changed');
  assert.deepEqual(mergeHeaders(), {});
});
