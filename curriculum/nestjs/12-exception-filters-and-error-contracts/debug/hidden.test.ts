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

test('a valid subscription succeeds', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).post('/newsletter').send({ email: 'ada@example.test' }).timeout(3000).expect(201);
    assert.deepEqual(response.body, { subscribed: 'ada@example.test' });
  } finally {
    await instance.close();
  }
});

test('unknown routes follow the error contract', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/missing').timeout(3000).expect(404);
    assert.deepEqual(response.body, { statusCode: 404, code: 'not_found', message: 'Cannot GET /missing' });
  } finally {
    await instance.close();
  }
});

test('validation failures keep their details', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).post('/newsletter').send({ email: 'not-an-email' }).timeout(3000).expect(400);
    assert.equal(response.body.code, 'bad_request');
    assert.equal(response.body.message, 'Validation failed');
    assert.deepEqual(response.body.details, ['email must be an email']);
  } finally {
    await instance.close();
  }
});

test('crashes follow the error contract without leaking details', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/newsletter/stats').timeout(3000).expect(500);
    assert.deepEqual(response.body, { statusCode: 500, code: 'internal_error', message: 'Internal server error' });
  } finally {
    await instance.close();
  }
});
