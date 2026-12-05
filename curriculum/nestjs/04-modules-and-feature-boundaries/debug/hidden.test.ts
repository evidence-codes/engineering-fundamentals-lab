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

test('placing an order takes a payment', async () => {
  const response = await request(app.getHttpServer()).post('/orders').send({ item: 'book', amountCents: 1200 }).expect(201);
  assert.deepEqual(response.body, { id: 'o1', item: 'book', paymentId: 'p1' });
});

test('payments taken for orders are listed by the payments feature', async () => {
  const response = await request(app.getHttpServer()).get('/payments').expect(200);
  assert.deepEqual(response.body, [{ id: 'p1', amountCents: 1200 }]);
});
