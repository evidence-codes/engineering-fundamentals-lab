import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './solution';

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('every route on the public status controller is open', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    assert.deepEqual((await request(server).get('/status').timeout(3000).expect(200)).body, { up: true });
    assert.deepEqual((await request(server).get('/status/version').timeout(3000).expect(200)).body, { version: '1.4.0' });
  } finally {
    await instance.close();
  }
});

test('reports accept a known API key', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/reports').set('x-api-key', 'key-billing').timeout(3000).expect(200);
    assert.deepEqual(response.body, { reports: ['daily', 'weekly'] });
  } finally {
    await instance.close();
  }
});

test('a missing or unknown API key is 401 Unauthorized, not 403 Forbidden', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const missing = await request(server).get('/reports').timeout(3000);
    assert.equal(missing.status, 401, `no key: expected 401, got ${missing.status}`);
    const unknown = await request(server).get('/reports').set('x-api-key', 'key-guess').timeout(3000);
    assert.equal(unknown.status, 401, `unknown key: expected 401, got ${unknown.status}`);
  } finally {
    await instance.close();
  }
});
