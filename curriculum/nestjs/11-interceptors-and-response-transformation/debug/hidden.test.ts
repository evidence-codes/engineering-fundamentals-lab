import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, RatesService } from './solution';

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('every response says which API version answered', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/rates?currency=EUR').timeout(3000).expect(200);
    assert.equal(response.headers['x-api-version'], '2');
    assert.deepEqual(response.body, { currency: 'EUR', rate: 0.92, computation: 1 });
  } finally {
    await instance.close();
  }
});

test('a repeated GET is served from the cache', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const first = await request(server).get('/rates?currency=GBP').timeout(3000).expect(200);
    const second = await request(server).get('/rates?currency=GBP').timeout(3000).expect(200);
    assert.deepEqual(second.body, first.body);
    assert.equal(instance.get(RatesService).calls, 1);
  } finally {
    await instance.close();
  }
});

test('different query strings are different cache entries', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).get('/rates?currency=EUR').timeout(3000).expect(200);
    const usd = await request(server).get('/rates?currency=USD').timeout(3000).expect(200);
    assert.deepEqual(usd.body, { currency: 'USD', rate: 1, computation: 2 });
  } finally {
    await instance.close();
  }
});

test('POST requests always reach the handler', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const first = await request(server).post('/rates/recompute?currency=EUR').timeout(3000).expect(201);
    const second = await request(server).post('/rates/recompute?currency=EUR').timeout(3000).expect(201);
    assert.equal(first.body.computation, 1);
    assert.equal(second.body.computation, 2, 'the second POST must recompute, not replay the first');
  } finally {
    await instance.close();
  }
});
