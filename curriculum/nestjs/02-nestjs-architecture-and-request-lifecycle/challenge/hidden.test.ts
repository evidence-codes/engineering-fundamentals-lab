import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './solution';

let app: INestApplication;

before(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication({ logger: false });
  await app.init();
});

after(async () => {
  await app.close();
});

const KEY = { 'x-api-key': 'secret-key' };

test('a known order is returned inside a data envelope', async () => {
  const response = await request(app.getHttpServer()).get('/orders/2').set(KEY).expect(200);
  assert.deepEqual(response.body, { data: { id: 2, item: 'Mouse' } });
});

test('a request without the API key is rejected with 401', async () => {
  await request(app.getHttpServer()).get('/orders/1').expect(401);
  await request(app.getHttpServer()).get('/orders/1').set('x-api-key', 'wrong').expect(401);
});

test('the guard runs before the pipe: no key and a bad id still gives 401', async () => {
  await request(app.getHttpServer()).get('/orders/abc').expect(401);
});

test('a non-integer id with a valid key is rejected with 400', async () => {
  await request(app.getHttpServer()).get('/orders/abc').set(KEY).expect(400);
});

test('an unknown order returns an unwrapped 404 error', async () => {
  const response = await request(app.getHttpServer()).get('/orders/99').set(KEY).expect(404);
  assert.equal(response.body.statusCode, 404);
  assert.equal(response.body.data, undefined, 'error responses should not be wrapped by the interceptor');
});
