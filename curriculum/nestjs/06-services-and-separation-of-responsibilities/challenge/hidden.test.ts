import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { HttpException, type INestApplication } from '@nestjs/common';
import request from 'supertest';
import {
  AppModule,
  InventoryService,
  InvalidQuantityError,
  OrdersService,
  OutOfStockError,
  UnknownProductError,
} from './solution';

async function moduleWith(overrides: Array<[unknown, object]> = []) {
  let builder = Test.createTestingModule({ imports: [AppModule] });
  for (const [token, value] of overrides) builder = builder.overrideProvider(token).useValue(value);
  return builder.compile();
}

async function app(overrides: Array<[unknown, object]> = []): Promise<INestApplication> {
  const instance = (await moduleWith(overrides)).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('OrdersService computes totals with the bulk discount, without HTTP', async () => {
  const orders = (await moduleWith()).get(OrdersService);
  const first = orders.place('pen', 2);
  assert.deepEqual(first, { id: 1, sku: 'pen', quantity: 2, totalCents: 300 });
  const bulk = orders.place('pen', 10);
  assert.equal(bulk.id, 2);
  assert.equal(bulk.totalCents, 1350, '10 pens at 150 with 10% off');
  assert.equal(orders.place('notebook', 3).totalCents, 1200);
  assert.deepEqual(orders.find(2), bulk);
  assert.equal(orders.find(99), undefined);
});

test('OrdersService throws domain errors, not HTTP exceptions, and changes nothing on failure', async () => {
  const moduleRef = await moduleWith();
  const orders = moduleRef.get(OrdersService);
  const inventory = moduleRef.get(InventoryService);
  const cases: Array<[string, number, new (...args: never[]) => Error]> = [
    ['pen', 0, InvalidQuantityError],
    ['pen', 1.5, InvalidQuantityError],
    ['pen', -3, InvalidQuantityError],
    ['ghost', 1, UnknownProductError],
    ['lamp', 1, OutOfStockError],
    ['notebook', 6, OutOfStockError],
  ];
  for (const [sku, quantity, kind] of cases) {
    assert.throws(() => orders.place(sku, quantity), (error: unknown) => {
      assert.ok(error instanceof kind, `place(${sku}, ${quantity}) should throw ${kind.name}, got ${String(error)}`);
      assert.ok(!(error instanceof HttpException), `place(${sku}, ${quantity}) threw an HTTP exception; services should throw domain errors`);
      return true;
    });
  }
  assert.equal(inventory.available('notebook'), 5, 'a rejected order must not reserve stock');
  assert.equal(orders.place('notebook', 5).id, 1, 'failed orders must not consume ids');
  assert.equal(inventory.available('notebook'), 0);
});

test('OrdersService reserves stock through the injected InventoryService', async () => {
  const reservations: Array<[string, number]> = [];
  const fakeInventory = {
    available: () => 50,
    reserve: (sku: string, quantity: number) => { reservations.push([sku, quantity]); },
  };
  const orders = (await moduleWith([[InventoryService, fakeInventory]])).get(OrdersService);
  orders.place('lamp', 3);
  assert.deepEqual(reservations, [['lamp', 3]]);
});

test('OrdersController maps domain errors to HTTP status codes', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const created = await request(server).post('/orders').send({ sku: 'pen', quantity: 2 }).expect(201);
    assert.deepEqual(created.body, { id: 1, sku: 'pen', quantity: 2, totalCents: 300 });
    await request(server).post('/orders').send({ sku: 'pen', quantity: 0 }).expect(400);
    await request(server).post('/orders').send({ sku: 'ghost', quantity: 1 }).expect(404);
    await request(server).post('/orders').send({ sku: 'lamp', quantity: 1 }).expect(409);
    const found = await request(server).get('/orders/1').expect(200);
    assert.equal(found.body.totalCents, 300);
    await request(server).get('/orders/999').expect(404);
    await request(server).get('/orders/abc').expect(400);
  } finally {
    await instance.close();
  }
});

test('OrdersController delegates to OrdersService and re-throws unexpected errors', async () => {
  const fake = {
    place: (sku: string, quantity: number) => {
      if (sku === 'busy') throw new OutOfStockError('fake');
      if (sku === 'broken') throw new Error('database unavailable');
      return { id: 7, sku, quantity, totalCents: 1 };
    },
    find: (id: number) => (id === 7 ? { id: 7, sku: 'x', quantity: 1, totalCents: 1 } : undefined),
  };
  const instance = await app([[OrdersService, fake]]);
  try {
    const server = instance.getHttpServer();
    const created = await request(server).post('/orders').send({ sku: 'anything', quantity: 0 }).expect(201);
    assert.equal(created.body.id, 7, 'the controller should pass the request to OrdersService, which owns the rules');
    await request(server).post('/orders').send({ sku: 'busy', quantity: 1 }).expect(409);
    await request(server).post('/orders').send({ sku: 'broken', quantity: 1 }).expect(500);
    await request(server).get('/orders/7').expect(200);
    await request(server).get('/orders/8').expect(404);
  } finally {
    await instance.close();
  }
});
