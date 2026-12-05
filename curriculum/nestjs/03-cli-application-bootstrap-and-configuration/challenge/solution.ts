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

const ENVIRONMENTS = ['development', 'production', 'test'] as const;

function isEnvironment(value: string): value is Environment {
  return (ENVIRONMENTS as readonly string[]).includes(value);
}

export function loadConfig(env: Record<string, string | undefined>): AppConfig {
  const problems: string[] = [];

  const rawPort = env.PORT ?? '3000';
  const port = Number(rawPort);
  if (rawPort.trim() === '' || !Number.isInteger(port) || port < 1 || port > 65535) {
    problems.push(`PORT must be an integer from 1 to 65535, got "${rawPort}"`);
  }

  const rawEnv = env.NODE_ENV ?? 'development';
  if (!isEnvironment(rawEnv)) {
    problems.push(`NODE_ENV must be one of ${ENVIRONMENTS.join(', ')}, got "${rawEnv}"`);
  }

  const apiPrefix = (env.API_PREFIX ?? 'api').trim();
  if (apiPrefix === '') problems.push('API_PREFIX must not be empty');

  if (problems.length > 0) {
    throw new Error(`Invalid configuration:\n- ${problems.join('\n- ')}`);
  }
  return { port, env: rawEnv as Environment, apiPrefix };
}

export async function createApp(env: Record<string, string | undefined>): Promise<INestApplication> {
  const config = loadConfig(env);
  const app = await NestFactory.create(AppModule.forRoot(config), { logger: false });
  app.setGlobalPrefix(config.apiPrefix);
  await app.init();
  return app;
}
