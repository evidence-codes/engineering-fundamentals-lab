import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, StatusController, StatusService } from './solution';

async function boot(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  return app;
}

test('AppModule boots and resolves its dependencies', async () => {
  const app = await boot();
  assert.ok(app.get(StatusController), 'StatusController should be registered');
  assert.ok(app.get(StatusService), 'StatusService should be registered as a provider');
  await app.close();
});

test('GET /status returns ok with the first check', async () => {
  const app = await boot();
  const response = await request(app.getHttpServer()).get('/status').expect(200);
  assert.deepEqual(response.body, { status: 'ok', checks: 1 });
  await app.close();
});

test('the service is a singleton shared across requests', async () => {
  const app = await boot();
  await request(app.getHttpServer()).get('/status').expect(200);
  const second = await request(app.getHttpServer()).get('/status').expect(200);
  assert.deepEqual(second.body, { status: 'ok', checks: 2 });
  assert.equal(app.get(StatusService).status().checks, 3, 'the controller should use the injected singleton');
  await app.close();
});

test('the controller receives the service through its constructor', async () => {
  const fake = { status: () => ({ status: 'ok' as const, checks: 99 }) };
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).overrideProvider(StatusService).useValue(fake).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  const response = await request(app.getHttpServer()).get('/status').expect(200);
  assert.equal(response.body.checks, 99, 'overriding the provider should change the response — do not construct the service with new');
  await app.close();
});
