import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, BookingsService, ParseBookingRefPipe } from './solution';

const valid = { name: 'Ada', email: 'ada@example.test', guests: 2, date: '2030-05-01' };

async function app(fakeBookings?: object): Promise<INestApplication> {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  if (fakeBookings) builder = builder.overrideProvider(BookingsService).useValue(fakeBookings);
  const instance = (await builder.compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

function messages(body: { message?: unknown }): string {
  return Array.isArray(body.message) ? body.message.join(' | ') : String(body.message);
}

test('POST /bookings accepts a valid booking', async () => {
  const instance = await app();
  try {
    const created = await request(instance.getHttpServer()).post('/bookings').send({ ...valid, notes: 'window seat' }).expect(201);
    assert.deepEqual(created.body, { ref: 'BK-0001', ...valid, notes: 'window seat' });
    await request(instance.getHttpServer()).post('/bookings').send(valid).expect(201);
  } finally {
    await instance.close();
  }
});

test('POST /bookings rejects invalid fields with 400 and names them', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const cases: Array<[Record<string, unknown>, string]> = [
      [{ ...valid, name: '' }, 'name'],
      [{ ...valid, name: 'x'.repeat(81) }, 'name'],
      [{ ...valid, email: 'not-an-email' }, 'email'],
      [{ ...valid, guests: 0 }, 'guests'],
      [{ ...valid, guests: 9 }, 'guests'],
      [{ ...valid, guests: 2.5 }, 'guests'],
      [{ ...valid, guests: '2' }, 'guests'],
      [{ ...valid, date: 'next friday' }, 'date'],
      [{ ...valid, notes: 42 }, 'notes'],
      [{ name: 'Ada' }, 'email'],
    ];
    for (const [body, field] of cases) {
      const response = await request(server).post('/bookings').send(body);
      assert.equal(response.status, 400, `${JSON.stringify(body)} should be rejected`);
      assert.match(messages(response.body), new RegExp(field), `the 400 response should mention ${field}`);
    }
  } finally {
    await instance.close();
  }
});

test('POST /bookings rejects properties that are not part of the DTO', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).post('/bookings').send({ ...valid, ref: 'BK-9999' }).expect(400);
    assert.match(messages(response.body), /ref/);
  } finally {
    await instance.close();
  }
});

test('GET /bookings converts and validates query parameters', async () => {
  const calls: unknown[][] = [];
  const instance = await app({
    create: () => ({}),
    find: () => undefined,
    list: (...args: unknown[]) => { calls.push(args); return []; },
  });
  try {
    const server = instance.getHttpServer();
    await request(server).get('/bookings?minGuests=3&limit=5').expect(200);
    await request(server).get('/bookings').expect(200);
    assert.deepEqual(calls, [[3, 5], [1, 10]], 'the service should receive numbers, with defaults 1 and 10');
    for (const query of ['limit=0', 'limit=51', 'limit=ten', 'minGuests=1.5']) {
      await request(server).get(`/bookings?${query}`).expect(400);
    }
    assert.equal(calls.length, 2, 'invalid queries must not reach the service');
  } finally {
    await instance.close();
  }
});

test('ParseBookingRefPipe normalises and rejects references', async () => {
  const pipe = new ParseBookingRefPipe();
  assert.equal(pipe.transform(' bk-0042 '), 'BK-0042');
  for (const bad of ['BK-42', 'XY-0001', 'BK-00001', '']) {
    assert.throws(() => pipe.transform(bad), (error: unknown) => (error as { getStatus?: () => number }).getStatus?.() === 400, bad);
  }
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).post('/bookings').send(valid).expect(201);
    const found = await request(server).get('/bookings/bk-0001').expect(200);
    assert.equal(found.body.name, 'Ada');
    await request(server).get('/bookings/BK-0002').expect(404);
    await request(server).get('/bookings/nope').expect(400);
  } finally {
    await instance.close();
  }
});
