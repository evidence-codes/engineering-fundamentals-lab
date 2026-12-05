import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './solution';

async function boot() {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  return app;
}

test('the application boots', async () => {
  const app = await boot();
  await app.close();
});

test('GET /products lists the catalogue', async () => {
  const app = await boot();
  const response = await request(app.getHttpServer()).get('/products').expect(200);
  assert.deepEqual(response.body, [{ id: 1, name: 'Keyboard' }, { id: 2, name: 'Mouse' }]);
  await app.close();
});

test('GET /products/count returns the number of products', async () => {
  const app = await boot();
  const response = await request(app.getHttpServer()).get('/products/count').expect(200);
  assert.deepEqual(response.body, { count: 2 });
  await app.close();
});
