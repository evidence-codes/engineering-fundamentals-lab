import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, AuditLog } from './solution';

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('admin requests complete and carry a request id', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/admin/users').timeout(3000).expect(200);
    assert.deepEqual(response.body, ['ada', 'lin']);
    assert.match(String(response.headers['x-request-id']), /^[0-9a-f-]{36}$/);
  } finally {
    await instance.close();
  }
});

test('every admin route is audited with its request id', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const users = await request(server).get('/admin/users').timeout(3000).expect(200);
    const stats = await request(server).get('/admin/stats').timeout(3000).expect(200);
    const entries = instance.get(AuditLog).entries;
    assert.deepEqual(entries, [
      `GET /admin/users ${users.headers['x-request-id']}`,
      `GET /admin/stats ${stats.headers['x-request-id']}`,
    ]);
  } finally {
    await instance.close();
  }
});

test('public routes are not audited and have no request id', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/public/status').timeout(3000).expect(200);
    assert.equal(response.headers['x-request-id'], undefined);
    assert.deepEqual(instance.get(AuditLog).entries, []);
  } finally {
    await instance.close();
  }
});

test('maintenance mode stops admin requests before they are audited', async () => {
  const instance = await app();
  try {
    await request(instance.getHttpServer()).get('/admin/users').set('x-maintenance', 'on').timeout(3000).expect(503);
    assert.deepEqual(instance.get(AuditLog).entries, []);
  } finally {
    await instance.close();
  }
});
