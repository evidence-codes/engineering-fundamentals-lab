import { Controller, DynamicModule, Get, Inject, Module, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

export type Environment = 'development' | 'production' | 'test';

export interface AppConfig {
  port: number;
  env: Environment;
  apiPrefix: string;
}

export const APP_CONFIG = Symbol('APP_CONFIG');

@Controller('info')
export class InfoController {
  constructor(@Inject(APP_CONFIG) private readonly config: AppConfig) {}

  @Get()
  info() {
    return { env: this.config.env, prefix: this.config.apiPrefix };
  }
}

@Module({ controllers: [InfoController] })
export class AppModule {
  static forRoot(config: AppConfig): DynamicModule {
    return { module: AppModule, providers: [{ provide: APP_CONFIG, useValue: config }] };
  }
}

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  // TODO: parse and validate PORT, NODE_ENV and API_PREFIX; report every problem at once
  return { port: 3000, env: 'development', apiPrefix: 'api' };
}

export async function createApp(env: Record<string, string | undefined>): Promise<INestApplication> {
  // TODO: load config, create the app with AppModule.forRoot(config), set the prefix, init
  throw new Error('not implemented');
}
