import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, codeFor, ErrorLog } from './solution';

async function app(): Promise<INestApplication> {
  const instance = (await Test.createTestingModule({ imports: [AppModule] }).compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('codeFor maps statuses to stable codes', () => {
  const cases: Array<[number, string]> = [
    [400, 'bad_request'], [401, 'unauthorized'], [403, 'forbidden'], [404, 'not_found'], [409, 'conflict'],
    [422, 'unprocessable'], [429, 'too_many_requests'], [418, 'client_error'], [500, 'internal_error'], [503, 'internal_error'],
  ];
  for (const [status, code] of cases) assert.equal(codeFor(status), code, `codeFor(${status})`);
});

test('domain errors become 404 and 409 in the contract shape', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const missing = await request(server).get('/orders/o-9').timeout(3000).expect(404);
    assert.deepEqual(missing.body, { statusCode: 404, code: 'not_found', message: 'Order o-9 does not exist', path: '/orders/o-9' });
    const duplicate = await request(server).post('/orders').send({ sku: 'kettle', quantity: 2 }).timeout(3000).expect(409);
    assert.deepEqual(duplicate.body, { statusCode: 409, code: 'conflict', message: 'An order for kettle already exists', path: '/orders' });
    await request(server).get('/orders/o-1').timeout(3000).expect(200);
  } finally {
    await instance.close();
  }
});

test('Nest HTTP exceptions, unknown routes and validation failures use the same contract', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const forbidden = await request(server).get('/orders/archive').timeout(3000).expect(403);
    assert.deepEqual(forbidden.body, { statusCode: 403, code: 'forbidden', message: 'The archive is read-only today', path: '/orders/archive' });
    const route = await request(server).get('/nope?x=1').timeout(3000).expect(404);
    assert.deepEqual(route.body, { statusCode: 404, code: 'not_found', message: 'Cannot GET /nope?x=1', path: '/nope?x=1' });
    const invalid = await request(server).post('/orders').send({ sku: '', quantity: 0 }).timeout(3000).expect(400);
    assert.equal(invalid.body.code, 'bad_request');
    assert.equal(invalid.body.message, 'Validation failed');
    assert.equal(invalid.body.path, '/orders');
    assert.ok(Array.isArray(invalid.body.details), 'validation errors list their details');
    assert.ok(invalid.body.details.some((d: string) => d.includes('sku')), 'details mention sku');
    assert.ok(invalid.body.details.some((d: string) => d.includes('quantity')), 'details mention quantity');
    assert.deepEqual(Object.keys(invalid.body).sort(), ['code', 'details', 'message', 'path', 'statusCode']);
  } finally {
    await instance.close();
  }
});

test('unexpected errors are a generic 500 and are logged, never leaked', async () => {
  const instance = await app();
  try {
    const response = await request(instance.getHttpServer()).get('/orders/report').timeout(3000).expect(500);
    assert.deepEqual(response.body, { statusCode: 500, code: 'internal_error', message: 'Internal server error', path: '/orders/report' });
    assert.ok(!response.text.includes('10.0.3.7'), 'the internal error message must not reach the client');
    const records = instance.get(ErrorLog).records;
    assert.equal(records.length, 1, 'the unexpected error is recorded once');
    assert.equal(records[0].path, '/orders/report');
    assert.ok(records[0].error instanceof Error && records[0].error.message.includes('ECONNREFUSED'), 'the original error is kept for operators');
  } finally {
    await instance.close();
  }
});

test('expected errors are not logged as unexpected', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).get('/orders/o-9').timeout(3000).expect(404);
    await request(server).get('/orders/archive').timeout(3000).expect(403);
    assert.equal(instance.get(ErrorLog).records.length, 0);
  } finally {
    await instance.close();
  }
});
