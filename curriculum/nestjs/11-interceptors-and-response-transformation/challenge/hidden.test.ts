import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, REDACTED_KEYS, UsersService } from './solution';

async function app(redacted?: string[]): Promise<INestApplication> {
  const builder = Test.createTestingModule({ imports: [AppModule] });
  if (redacted) builder.overrideProvider(REDACTED_KEYS).useValue(redacted);
  const instance = (await builder.compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

const TIME = /^\d+ms$/;

test('results are wrapped in { data } with secrets removed at every depth', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const one = await request(server).get('/users/1').timeout(3000).expect(200);
    assert.deepEqual(one.body, { data: { id: 1, name: 'Ada', email: 'ada@example.test', profile: { city: 'London' } } });
    const list = await request(server).get('/users').timeout(3000).expect(200);
    assert.deepEqual(list.body, {
      data: [
        { id: 1, name: 'Ada', email: 'ada@example.test', profile: { city: 'London' } },
        { id: 2, name: 'Lin', email: 'lin@example.test', profile: { city: 'Taipei' } },
      ],
    });
    const stored = instance.get(UsersService).all()[0];
    assert.equal(stored.passwordHash, 'h1', 'redaction must copy, not change the stored users');
    assert.equal(stored.profile.apiToken, 't1', 'redaction must copy, not change the stored users');
  } finally {
    await instance.close();
  }
});

test('an undefined result becomes { data: null }, and @Raw() routes are not wrapped', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    assert.deepEqual((await request(server).get('/users/1/nickname').timeout(3000).expect(200)).body, { data: null });
    assert.deepEqual((await request(server).get('/health').timeout(3000).expect(200)).body, { status: 'ok' });
  } finally {
    await instance.close();
  }
});

test('errors keep their own body and status', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const missing = await request(server).get('/users/99').timeout(3000).expect(404);
    assert.deepEqual(missing.body, { statusCode: 404, message: 'User 99 not found', error: 'Not Found' });
    const invalid = await request(server).get('/users/abc').timeout(3000).expect(400);
    assert.equal(invalid.body.data, undefined);
  } finally {
    await instance.close();
  }
});

test('every response carries X-Response-Time, including errors and raw routes', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    for (const [path, status] of [['/users', 200], ['/health', 200], ['/users/99', 404]] as const) {
      const response = await request(server).get(path).timeout(3000).expect(status);
      assert.match(String(response.headers['x-response-time']), TIME, `${path} should have X-Response-Time`);
    }
  } finally {
    await instance.close();
  }
});

test('the redacted keys come from the injected REDACTED_KEYS provider', async () => {
  const instance = await app(['email', 'city']);
  try {
    const one = await request(instance.getHttpServer()).get('/users/2').timeout(3000).expect(200);
    assert.deepEqual(one.body, { data: { id: 2, name: 'Lin', passwordHash: 'h2', profile: { apiToken: 't2' } } });
  } finally {
    await instance.close();
  }
});
