import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, BooksService } from './solution';

async function boot(override?: object): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  if (override) builder = builder.overrideProvider(BooksService).useValue(override);
  const app = (await builder.compile()).createNestApplication({ logger: false });
  await app.init();
  return app;
}

test('GET /books lists books with an optional author filter and a numeric limit', async () => {
  const app = await boot();
  try {
    const all = await request(app.getHttpServer()).get('/books').expect(200);
    assert.equal(all.body.length, 3);
    const byAuthor = await request(app.getHttpServer()).get('/books?author=Hunt').expect(200);
    assert.deepEqual(byAuthor.body.map((b: { id: number }) => b.id), [2]);
    const limited = await request(app.getHttpServer()).get('/books?limit=2').expect(200);
    assert.equal(limited.body.length, 2);
    await request(app.getHttpServer()).get('/books?limit=ten').expect(400);
  } finally {
    await app.close();
  }
});

test('GET /books/count is reachable despite the :id route', async () => {
  const app = await boot();
  try {
    await request(app.getHttpServer()).get('/books/count').expect(200, { count: 3 });
  } finally {
    await app.close();
  }
});

test('GET /books/:id converts the id and reports missing books', async () => {
  const app = await boot();
  try {
    const found = await request(app.getHttpServer()).get('/books/2').expect(200);
    assert.equal(found.body.title, 'The Pragmatic Programmer');
    await request(app.getHttpServer()).get('/books/99').expect(404);
    await request(app.getHttpServer()).get('/books/abc').expect(400);
  } finally {
    await app.close();
  }
});

test('POST creates with 201 and DELETE removes with 204', async () => {
  const app = await boot();
  try {
    const created = await request(app.getHttpServer()).post('/books').send({ title: 'Refactoring', author: 'Fowler' }).expect(201);
    assert.deepEqual(created.body, { id: 4, title: 'Refactoring', author: 'Fowler' });
    const removed = await request(app.getHttpServer()).delete('/books/4').expect(204);
    assert.equal(removed.text, '');
    await request(app.getHttpServer()).get('/books/4').expect(404);
    await request(app.getHttpServer()).delete('/books/4').expect(404);
  } finally {
    await app.close();
  }
});

test('the controller delegates to BooksService', async () => {
  const calls: unknown[][] = [];
  const fake = {
    list: (...args: unknown[]) => { calls.push(['list', ...args]); return [{ id: 42, title: 'Fake', author: 'Test' }]; },
    count: () => 7,
    find: (id: number) => ({ id, title: 'Fake', author: 'Test' }),
    create: (title: string, author: string) => ({ id: 100, title, author }),
    remove: () => undefined,
  };
  const app = await boot(fake);
  try {
    const listed = await request(app.getHttpServer()).get('/books?author=X&limit=3').expect(200);
    assert.deepEqual(listed.body, [{ id: 42, title: 'Fake', author: 'Test' }]);
    assert.deepEqual(calls, [['list', 'X', 3]], 'list should receive the author and a numeric limit');
    await request(app.getHttpServer()).get('/books/count').expect(200, { count: 7 });
  } finally {
    await app.close();
  }
});
