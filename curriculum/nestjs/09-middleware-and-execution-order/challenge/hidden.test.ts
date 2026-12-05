import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AccessLog, AppModule, RequestIdMiddleware } from './solution';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('every response carries a request id, generated or reused', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const generated = await request(server).get('/ping').timeout(3000).expect(200);
    assert.match(String(generated.headers['x-request-id']), UUID);
    const reused = await request(server).get('/ping').set('x-request-id', 'client-abc-123').timeout(3000).expect(200);
    assert.equal(reused.headers['x-request-id'], 'client-abc-123');
    for (const bad of ['short', 'has spaces in it', 'x'.repeat(65), 'semi;colon-1234']) {
      const replaced = await request(server).get('/ping').set('x-request-id', bad).timeout(3000).expect(200);
      assert.match(String(replaced.headers['x-request-id']), UUID, `an invalid id (${bad}) is replaced`);
    }
  } finally {
    await instance.close();
  }
});

test('handlers can read the request id', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/api/items').set('x-api-key', 'lab-key').timeout(3000).expect(200);
    assert.deepEqual(response.body.items, ['kettle', 'lamp']);
    assert.match(String(response.headers['x-request-id']), UUID);
    assert.equal(response.body.requestId, response.headers['x-request-id']);
  } finally {
    await instance.close();
  }
});

test('API requests are logged with their final status, including ones a guard rejects', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const ok = await request(server).get('/api/items').set('x-api-key', 'lab-key').timeout(3000).expect(200);
    const missing = await request(server).get('/api/items/9').set('x-api-key', 'lab-key').timeout(3000).expect(404);
    const denied = await request(server).get('/api/items').timeout(3000).expect(403);
    await request(server).get('/api/health').timeout(3000).expect(200);
    await request(server).get('/ping').timeout(3000).expect(200);
    assert.deepEqual(instance.get(AccessLog).entries, [
      { method: 'GET', path: '/api/items', status: 200, requestId: ok.headers['x-request-id'] },
      { method: 'GET', path: '/api/items/9', status: 404, requestId: missing.headers['x-request-id'] },
      { method: 'GET', path: '/api/items', status: 403, requestId: denied.headers['x-request-id'] },
    ]);
  } finally {
    await instance.close();
  }
});

test('RequestIdMiddleware calls next exactly once', () => {
  let calls = 0;
  const headers: Record<string, string> = {};
  const req = { headers: {} } as never;
  const res = { setHeader: (name: string, value: string) => { headers[name] = value; } } as never;
  new RequestIdMiddleware().use(req, res, () => { calls += 1; });
  assert.equal(calls, 1);
  assert.match(String(headers['x-request-id']), UUID);
});
