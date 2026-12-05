import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, hashPassword, toUserResponse, type UpdateProfileDto, type User, type UserResponseDto, UsersService } from './solution';

// Compile-time contracts.
// @ts-expect-error passwordHash is not part of the response contract
const leak = (response: UserResponseDto) => response.passwordHash;
// @ts-expect-error role cannot be set through a profile update
const promote: UpdateProfileDto = { role: 'admin' };
const isoText: string = ({} as UserResponseDto).createdAt;
void leak; void promote; void isoText;

const RESPONSE_KEYS = ['createdAt', 'displayName', 'email', 'id', 'role'];

async function app(fakeUsers?: object): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  if (fakeUsers) builder = builder.overrideProvider(UsersService).useValue(fakeUsers);
  const instance = (await builder.compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('toUserResponse maps exactly the public fields', () => {
  const user: User = {
    id: 3, email: 'ada@example.test', displayName: 'Ada', passwordHash: 'secret-hash', role: 'admin',
    createdAt: new Date('2025-01-02T03:04:05.000Z'),
  };
  const response = toUserResponse(user);
  assert.deepEqual(response, { id: 3, email: 'ada@example.test', displayName: 'Ada', role: 'admin', createdAt: '2025-01-02T03:04:05.000Z' });
});

test('POST /users stores a hashed member and returns only public fields', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const created = await request(server).post('/users')
      .send({ email: 'lin@example.test', displayName: 'Lin', password: 'hunter2', role: 'admin', id: 50 })
      .expect(201);
    assert.deepEqual(Object.keys(created.body).sort(), RESPONSE_KEYS);
    assert.equal(created.body.id, 1, 'the id comes from the service, not the body');
    assert.equal(created.body.role, 'member', 'the role comes from the service, not the body');
    assert.ok(!Number.isNaN(Date.parse(created.body.createdAt)));
    const stored = instance.get(UsersService).find(1);
    assert.equal(stored.passwordHash, hashPassword('hunter2'));
    assert.equal((stored as unknown as Record<string, unknown>).password, undefined, 'the plain password must not be stored');
  } finally {
    await instance.close();
  }
});

test('PATCH /users/:id changes only the display name', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/users').send({ email: 'eve@example.test', displayName: 'Eve', password: 'pw' }).expect(201);
    const updated = await request(server).patch('/users/1')
      .send({ displayName: 'Eve A.', role: 'admin', passwordHash: 'x', email: 'root@example.test', id: 9 })
      .expect(200);
    assert.deepEqual(Object.keys(updated.body).sort(), RESPONSE_KEYS);
    assert.equal(updated.body.displayName, 'Eve A.');
    assert.equal(updated.body.role, 'member');
    assert.equal(updated.body.email, 'eve@example.test');
    assert.equal(updated.body.id, 1);
    assert.equal(instance.get(UsersService).find(1).passwordHash, hashPassword('pw'));
    const unchanged = await request(server).patch('/users/1').send({}).expect(200);
    assert.equal(unchanged.body.displayName, 'Eve A.');
    await request(server).patch('/users/77').send({ displayName: 'x' }).expect(404);
  } finally {
    await instance.close();
  }
});

test('GET /users/:id never sends the entity, even from a fake service', async () => {
  const entity: User = {
    id: 5, email: 'kim@example.test', displayName: 'Kim', passwordHash: 'do-not-send', role: 'member',
    createdAt: new Date('2024-06-01T00:00:00.000Z'),
  };
  const instance = await app({
    create: () => entity,
    find: (id: number) => {
      if (id !== 5) throw new Error('unexpected id');
      return entity;
    },
    updateProfile: () => entity,
  });
  try {
    const found = await request(instance.getHttpServer()).get('/users/5').expect(200);
    assert.deepEqual(found.body, { id: 5, email: 'kim@example.test', displayName: 'Kim', role: 'member', createdAt: '2024-06-01T00:00:00.000Z' });
  } finally {
    await instance.close();
  }
});

test('GET /users/:id returns 404 for unknown users', async () => {
  const instance = await app();
  try {
    await request(instance.getHttpServer()).get('/users/123').expect(404);
    await request(instance.getHttpServer()).get('/users/abc').expect(400);
  } finally {
    await instance.close();
  }
});
