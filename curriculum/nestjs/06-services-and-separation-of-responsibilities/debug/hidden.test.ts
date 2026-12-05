import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, InvalidNoteError, NotesService } from './solution';

async function app(fakeNotes?: object): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  if (fakeNotes) builder = builder.overrideProvider(NotesService).useValue(fakeNotes);
  const instance = (await builder.compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('POST /notes trims titles and rejects blank ones', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const created = await request(server).post('/notes').send({ title: '  Plan  ', body: 'x' }).expect(201);
    assert.equal(created.body.title, 'Plan');
    await request(server).post('/notes').send({ title: '   ', body: 'x' }).expect(400);
  } finally {
    await instance.close();
  }
});

test('imported notes appear in GET /notes', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/notes').send({ title: 'typed', body: '' }).expect(201);
    const result = await request(server).post('/notes/import').send({ text: 'first|a\nsecond|b' }).expect(201);
    assert.deepEqual(result.body, { imported: 2, rejected: 0 });
    const listed = await request(server).get('/notes').expect(200);
    assert.deepEqual(listed.body.map((note: { title: string }) => note.title), ['typed', 'first', 'second']);
  } finally {
    await instance.close();
  }
});

test('the title rule holds for every caller of NotesService, including the import', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const notes = moduleRef.get(NotesService);
  assert.throws(() => notes.create('   ', 'x'), InvalidNoteError);
  assert.equal(notes.create('  Hi ', '').title, 'Hi');

  const instance = await app();
  try {
    const result = await request(instance.getHttpServer()).post('/notes/import').send({ text: '  |blank\nok|fine' }).expect(201);
    assert.deepEqual(result.body, { imported: 1, rejected: 1 });
  } finally {
    await instance.close();
  }
});

test('sorting a listing does not reorder the stored notes', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/notes').send({ title: 'zebra', body: '' }).expect(201);
    await request(server).post('/notes').send({ title: 'apple', body: '' }).expect(201);
    const sorted = await request(server).get('/notes?sort=title').expect(200);
    assert.deepEqual(sorted.body.map((note: { title: string }) => note.title), ['apple', 'zebra']);
    const latest = await request(server).get('/notes/latest').expect(200);
    assert.equal(latest.body.title, 'apple', 'the latest note is the one created last');
    const unsorted = await request(server).get('/notes').expect(200);
    assert.deepEqual(unsorted.body.map((note: { title: string }) => note.title), ['zebra', 'apple']);
  } finally {
    await instance.close();
  }
});

test('the controller uses the NotesService that Nest injects', async () => {
  const fake = {
    create: () => ({ id: 1, title: 'fake', body: '' }),
    list: () => [{ id: 42, title: 'from the injected service', body: '' }],
    latest: () => ({ id: 42, title: 'from the injected service', body: '' }),
  };
  const instance = await app(fake);
  try {
    const listed = await request(instance.getHttpServer()).get('/notes').expect(200);
    assert.equal(listed.body[0]?.id, 42, 'GET /notes should read from the injected NotesService');
  } finally {
    await instance.close();
  }
});
