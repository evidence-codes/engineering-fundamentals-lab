import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp, loadConfig } from './solution';

test('loadConfig applies defaults', () => {
  assert.deepEqual(loadConfig({}), { port: 3000, env: 'development', apiPrefix: 'api' });
});

test('loadConfig parses provided values', () => {
  assert.deepEqual(loadConfig({ PORT: '8080', NODE_ENV: 'production', API_PREFIX: ' v1 ' }), { port: 8080, env: 'production', apiPrefix: 'v1' });
});

test('loadConfig rejects invalid ports', () => {
  for (const PORT of ['80a', '0', '70000', '80.5', '']) {
    assert.throws(() => loadConfig({ PORT }), /PORT/, `PORT=${JSON.stringify(PORT)} should be rejected`);
  }
});

test('loadConfig rejects unknown environments and empty prefixes', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'staging' }), /NODE_ENV/);
  assert.throws(() => loadConfig({ API_PREFIX: '   ' }), /API_PREFIX/);
});

test('loadConfig reports every problem at once', () => {
  assert.throws(() => loadConfig({ PORT: 'x', NODE_ENV: 'y' }), (error: Error) => /PORT/.test(error.message) && /NODE_ENV/.test(error.message));
});

test('createApp serves routes under the configured prefix', async () => {
  const app = await createApp({ API_PREFIX: 'v2', NODE_ENV: 'test' });
  try {
    await request(app.getHttpServer()).get('/v2/info').expect(200, { env: 'test', prefix: 'v2' });
    await request(app.getHttpServer()).get('/info').expect(404);
  } finally {
    await app.close();
  }
});

test('createApp uses the default prefix', async () => {
  const app = await createApp({});
  try {
    await request(app.getHttpServer()).get('/api/info').expect(200, { env: 'development', prefix: 'api' });
  } finally {
    await app.close();
  }
});

test('createApp fails fast on invalid configuration', async () => {
  await assert.rejects(() => createApp({ PORT: 'nope' }), /PORT/);
});
