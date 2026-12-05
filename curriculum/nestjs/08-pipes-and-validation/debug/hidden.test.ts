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

test('POST /articles validates the title', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/articles').send({ title: 'Hello Pipes' }).expect(201);
    for (const title of ['', 42, 'x'.repeat(101)]) {
      await request(server).post('/articles').send({ title }).expect(400);
    }
    await request(server).post('/articles').send({}).expect(400);
  } finally {
    await instance.close();
  }
});

test('POST /articles keeps a valid summary and rejects an invalid one', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const created = await request(server).post('/articles').send({ title: 'With Summary', summary: 'Short and sweet.' }).expect(201);
    assert.deepEqual(created.body, { slug: 'with-summary', title: 'With Summary', summary: 'Short and sweet.' });
    await request(server).post('/articles').send({ title: 'Bad', summary: 7 }).expect(400);
    await request(server).post('/articles').send({ title: 'Long', summary: 'y'.repeat(301) }).expect(400);
  } finally {
    await instance.close();
  }
});

test('POST /articles rejects unknown properties', async () => {
  const instance = await app();
  try {
    await request(instance.getHttpServer()).post('/articles').send({ title: 'Sneaky', slug: 'admin' }).expect(400);
  } finally {
    await instance.close();
  }
});

test('GET /articles converts and validates limit', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    for (const title of ['One', 'Two', 'Three']) {
      await request(server).post('/articles').send({ title }).expect(201);
    }
    const two = await request(server).get('/articles?limit=2').expect(200);
    assert.equal(two.body.length, 2);
    const all = await request(server).get('/articles').expect(200);
    assert.equal(all.body.length, 3);
    for (const query of ['limit=0', 'limit=21', 'limit=abc']) {
      await request(server).get(`/articles?${query}`).expect(400);
    }
  } finally {
    await instance.close();
  }
});

test('GET /articles/:slug checks the slug and finds the article', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/articles').send({ title: 'Pipes in Nest' }).expect(201);
    const found = await request(server).get('/articles/pipes-in-nest').expect(200);
    assert.equal(found.body.title, 'Pipes in Nest');
    await request(server).get('/articles/missing-article').expect(404);
    await request(server).get('/articles/Not_A_Slug').expect(400);
  } finally {
    await instance.close();
  }
});
