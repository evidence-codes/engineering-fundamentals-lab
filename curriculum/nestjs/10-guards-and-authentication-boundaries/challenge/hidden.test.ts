import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule, Clock, SessionStore, type Session } from './solution';

async function app(configure?: (builder: ReturnType<typeof Test.createTestingModule>) => void): Promise<INestApplication> {
  const builder = Test.createTestingModule({ imports: [AppModule] });
  configure?.(builder);
  const instance = (await builder.compile()).createNestApplication({ logger: false });
  await instance.init();
  return instance;
}

test('public routes need no token, on the controller or a single handler', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    assert.deepEqual((await request(server).get('/health').timeout(3000).expect(200)).body, { status: 'ok' });
    assert.deepEqual((await request(server).get('/notes/count').timeout(3000).expect(200)).body, { count: 3 });
  } finally {
    await instance.close();
  }
});

test('every other route rejects missing, malformed, unknown and expired tokens with 401', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const cases: Array<[string, string | undefined]> = [
      ['/me', undefined],
      ['/me', 'tok-ada'],
      ['/me', 'Basic tok-ada'],
      ['/me', 'Bearer'],
      ['/me', 'Bearer tok-ada extra'],
      ['/me', 'Bearer tok-nobody'],
      ['/me', 'Bearer tok-old'],
      ['/notes', undefined],
      ['/notes/1', 'Bearer tok-nobody'],
    ];
    for (const [path, header] of cases) {
      const call = request(server).get(path).timeout(3000);
      if (header !== undefined) call.set('Authorization', header);
      const response = await call;
      assert.equal(response.status, 401, `${path} with ${header ?? 'no Authorization header'} should be 401, got ${response.status}`);
      assert.equal(response.headers['www-authenticate'], 'Bearer', `${path} with ${header ?? 'no header'} should send WWW-Authenticate: Bearer`);
    }
  } finally {
    await instance.close();
  }
});

test('a valid token makes the principal available to handlers', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    const me = await request(server).get('/me').set('Authorization', 'Bearer tok-ada').timeout(3000).expect(200);
    assert.deepEqual(me.body, { userId: 'ada', name: 'Ada' }, 'the principal carries userId and name only');
    const notes = await request(server).get('/notes').set('Authorization', 'bearer tok-ada').timeout(3000).expect(200);
    assert.deepEqual(notes.body.map((note: { id: number }) => note.id), [1, 3]);
    await request(server).get('/notes/2').set('Authorization', 'Bearer tok-ada').timeout(3000).expect(404);
  } finally {
    await instance.close();
  }
});

test('the guard runs before pipes: an anonymous request never reaches validation', async () => {
  const instance = await app();
  try {
    const server = instance.getHttpServer();
    await request(server).get('/notes/abc').timeout(3000).expect(401);
    await request(server).get('/notes/abc').set('Authorization', 'Bearer tok-ada').timeout(3000).expect(400);
    await request(server).get('/notes/3').set('Authorization', 'Bearer tok-ada').timeout(3000).expect(200);
  } finally {
    await instance.close();
  }
});

test('the guard uses the injected session store and clock', async () => {
  const sessions = new Map<string, Session>([['tok-lin', { userId: 'lin', name: 'Lin', expiresAt: 1_000 }]]);
  let now = 999;
  const instance = await app(builder => {
    builder.overrideProvider(SessionStore).useValue({ find: (token: string) => sessions.get(token) });
    builder.overrideProvider(Clock).useValue({ now: () => now });
  });
  try {
    const server = instance.getHttpServer();
    assert.deepEqual((await request(server).get('/me').set('Authorization', 'Bearer tok-lin').timeout(3000).expect(200)).body, { userId: 'lin', name: 'Lin' });
    await request(server).get('/me').set('Authorization', 'Bearer tok-ada').timeout(3000).expect(401);
    now = 1_000;
    await request(server).get('/me').set('Authorization', 'Bearer tok-lin').timeout(3000).expect(401);
  } finally {
    await instance.close();
  }
});
