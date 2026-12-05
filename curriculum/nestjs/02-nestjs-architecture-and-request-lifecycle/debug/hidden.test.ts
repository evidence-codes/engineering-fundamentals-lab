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

test('requests without the key are forbidden', async () => {
  await request(app.getHttpServer()).get('/invoices/1').expect(403);
});

test('a known invoice is returned inside a data envelope', async () => {
  const response = await request(app.getHttpServer()).get('/invoices/1').set('x-api-key', 'secret-key').expect(200);
  assert.deepEqual(response.body, { data: { id: 1, total: 120 } });
});

test('an unknown invoice returns 404, not 500', async () => {
  const response = await request(app.getHttpServer()).get('/invoices/99').set('x-api-key', 'secret-key');
  assert.equal(response.status, 404);
});
