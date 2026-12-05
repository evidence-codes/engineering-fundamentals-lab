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

test('GET /items/search reaches the search handler', async () => {
  const response = await request(app.getHttpServer()).get('/items/search?q=ke').expect(200);
  assert.deepEqual(response.body, [{ id: 1, name: 'keyboard' }, { id: 4, name: 'key light' }]);
});

test('GET /items paginates with numeric page values', async () => {
  const response = await request(app.getHttpServer()).get('/items?page=2&size=2').expect(200);
  assert.deepEqual(response.body, { items: [{ id: 3, name: 'monitor' }, { id: 4, name: 'key light' }], page: 2, nextPage: 3 });
  const first = await request(app.getHttpServer()).get('/items').expect(200);
  assert.deepEqual(first.body.nextPage, 2);
});

test('GET /items/:id returns 404 for a missing item', async () => {
  await request(app.getHttpServer()).get('/items/2').expect(200, { id: 2, name: 'mouse' });
  await request(app.getHttpServer()).get('/items/99').expect(404);
});
