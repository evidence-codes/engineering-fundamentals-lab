import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Injectable, Module } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule, NotificationsModule, NotificationsService, UserRepository, UsersModule, UsersService } from './solution';

test('POST /users registers users and GET /users lists them', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  try {
    await request(app.getHttpServer()).post('/users').send({ name: 'Ada' }).expect(201, { id: 'u1', name: 'Ada' });
    await request(app.getHttpServer()).post('/users').send({ name: 'Grace' }).expect(201, { id: 'u2', name: 'Grace' });
    await request(app.getHttpServer()).get('/users').expect(200, [{ id: 'u1', name: 'Ada' }, { id: 'u2', name: 'Grace' }]);
    assert.deepEqual(app.get(NotificationsService).sent(), [
      { userId: 'u1', message: 'Welcome, Ada' },
      { userId: 'u2', message: 'Welcome, Grace' },
    ]);
  } finally {
    await app.close();
  }
});

test('NotificationsModule works on its own', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [NotificationsModule] }).compile();
  const service = moduleRef.get(NotificationsService);
  service.notify('x', 'hello');
  assert.deepEqual(service.sent(), [{ userId: 'x', message: 'hello' }]);
});

test('another feature that imports UsersModule can use UsersService', async () => {
  @Injectable()
  class Reports {
    constructor(readonly users: UsersService) {}
  }
  @Module({ imports: [UsersModule], providers: [Reports] })
  class ReportsModule {}
  const moduleRef = await Test.createTestingModule({ imports: [ReportsModule] }).compile();
  assert.ok(moduleRef.get(Reports).users instanceof UsersService);
});

test('UserRepository stays private to UsersModule', async () => {
  @Injectable()
  class Snooper {
    constructor(readonly repository: UserRepository) {}
  }
  @Module({ imports: [UsersModule], providers: [Snooper] })
  class SnoopingModule {}
  await assert.rejects(
    () => Test.createTestingModule({ imports: [SnoopingModule] }).compile(),
    /UserRepository/,
    'a module importing UsersModule must not be able to inject UserRepository',
  );
});

test('every importer of NotificationsModule shares one instance', async () => {
  @Injectable()
  class Audit {
    constructor(readonly notifications: NotificationsService) {}
  }
  @Module({ imports: [NotificationsModule], providers: [Audit], exports: [Audit] })
  class AuditModule {}
  const moduleRef = await Test.createTestingModule({ imports: [AppModule, AuditModule] }).compile();
  const app = moduleRef.createNestApplication({ logger: false });
  await app.init();
  try {
    await request(app.getHttpServer()).post('/users').send({ name: 'Linus' }).expect(201);
    assert.deepEqual(moduleRef.get(Audit).notifications.sent(), [{ userId: 'u1', message: 'Welcome, Linus' }]);
  } finally {
    await app.close();
  }
});
