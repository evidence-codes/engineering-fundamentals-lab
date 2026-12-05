import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, type CreateTaskDto } from './solution';

// Compile-time contract: the DTO describes the JSON that arrives, and JSON has no Date type.
// @ts-expect-error request bodies are JSON, so dueDate arrives as a string, not a Date
const wrongShape: CreateTaskDto = { title: 'x', dueDate: new Date() };
const rightShape: CreateTaskDto = { title: 'x', dueDate: '2030-01-01T00:00:00.000Z' };
void wrongShape; void rightShape;

const RESPONSE_KEYS = ['done', 'dueDate', 'id', 'ownerId', 'title'];

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('POST /tasks accepts an ISO date string and returns the response contract', async () => {
  const instance = await app();
  try {
    const due = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
    const created = await request(instance.getHttpServer()).post('/tasks').set('x-user-id', 'lin')
      .send({ title: 'Plan sprint', dueDate: due }).expect(201);
    assert.deepEqual(Object.keys(created.body).sort(), RESPONSE_KEYS);
    assert.deepEqual(created.body, { id: 2, title: 'Plan sprint', ownerId: 'lin', dueDate: due, done: false });
  } finally {
    await instance.close();
  }
});

test('POST /tasks rejects invalid and past dates with 400', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    for (const dueDate of ['next tuesday', '2001-01-01T00:00:00.000Z', '']) {
      await request(server).post('/tasks').set('x-user-id', 'lin').send({ title: 'x', dueDate }).expect(400);
    }
  } finally {
    await instance.close();
  }
});

test('GET /tasks/:id does not send internal notes', async () => {
  const instance = await app();
  try {
    const found = await request(instance.getHttpServer()).get('/tasks/1').expect(200);
    assert.deepEqual(found.body, { id: 1, title: 'Write report', ownerId: 'ada', dueDate: '2030-01-01T00:00:00.000Z', done: false });
    await request(instance.getHttpServer()).get('/tasks/9').expect(404);
  } finally {
    await instance.close();
  }
});

test('PATCH /tasks/:id changes only title and done', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const updated = await request(server).patch('/tasks/1')
      .send({ title: 'Write final report', done: true, ownerId: 'eve', id: 99, internalNotes: 'hacked', dueDate: '2001-01-01' })
      .expect(200);
    assert.deepEqual(updated.body, { id: 1, title: 'Write final report', ownerId: 'ada', dueDate: '2030-01-01T00:00:00.000Z', done: true });
    await request(server).get('/tasks/99').expect(404);
    const again = await request(server).get('/tasks/1').expect(200);
    assert.equal(again.body.ownerId, 'ada');
  } finally {
    await instance.close();
  }
});
