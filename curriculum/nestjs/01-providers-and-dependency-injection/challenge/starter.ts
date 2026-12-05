import { Controller, Get, Injectable, Module } from '@nestjs/common';

export class StatusService {
  // TODO: count calls and return { status: 'ok', checks: <count> }
}

export class StatusController {
  // TODO: inject StatusService and expose GET /status
}

@Module({})
export class AppModule {}
