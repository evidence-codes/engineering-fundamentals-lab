import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp, ports } from './solution';

test('ports are numbers derived from PORT', () => {
  assert.deepEqual(ports({ PORT: '8080' }), { http: 8080, metrics: 8081 });
  assert.deepEqual(ports({}), { http: 3000, metrics: 3001 });
});

test('createApp uses the env it is given', async () => {
  const app = await createApp({ PORT: '8080', API_PREFIX: 'v1' });
  try {
    const response = await request(app.getHttpServer()).get('/v1/health').expect(200);
    assert.deepEqual(response.body, { status: 'ok', port: 8080, metricsPort: 8081 });
  } finally {
    await app.close();
  }
});

test('routes are only served under the prefix', async () => {
  const app = await createApp({});
  try {
    await request(app.getHttpServer()).get('/api/health').expect(200);
    await request(app.getHttpServer()).get('/health').expect(404);
  } finally {
    await app.close();
  }
});
