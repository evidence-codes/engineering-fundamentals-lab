import { Controller, DynamicModule, Get, Inject, Module, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

export interface Ports {
  http: number;
  metrics: number;
}

export const PORTS = Symbol('PORTS');

export function ports(env: Record<string, string | undefined>): Ports {
  const http = env.PORT ?? '3000';
  return { http, metrics: http + 1 };
}

@Controller('health')
export class HealthController {
  constructor(@Inject(PORTS) private readonly ports: Ports) {}

  @Get()
  health() {
    return { status: 'ok', port: this.ports.http, metricsPort: this.ports.metrics };
  }
}

@Module({ controllers: [HealthController] })
export class AppModule {
  static forRoot(value: Ports): DynamicModule {
    return { module: AppModule, providers: [{ provide: PORTS, useValue: value }] };
  }
}

export async function createApp(env: Record<string, string | undefined>): Promise<INestApplication> {
  const app = await NestFactory.create(AppModule.forRoot(ports(process.env)), { logger: false });
  await app.init();
  app.setGlobalPrefix(env.API_PREFIX ?? 'api');
  return app;
}
