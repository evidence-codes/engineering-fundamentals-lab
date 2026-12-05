import { Controller, Get, Injectable, Module, SetMetadata, UnauthorizedException, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import type { Request } from 'express';

/** API keys by key value. Lookups are async because a real store would be a database. */
@Injectable()
export class ApiKeyStore {
  private readonly keys = new Map([['key-reporting', 'reporting'], ['key-billing', 'billing']]);

  async clientFor(key: string): Promise<string | undefined> {
    return this.keys.get(key);
  }
}

export const IS_PUBLIC = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC, true);

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly keys: ApiKeyStore) {}

  async canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.get<boolean>(IS_PUBLIC, context.getHandler());
    if (isPublic) return true;
    const request = context.getRequest<Request>();
    const key = request.headers['x-api-key'];
    const client = typeof key === 'string' ? await this.keys.clientFor(key) : undefined;
    if (!client) return false;
    request.headers['x-client'] = client;
    return true;
  }
}

@Public()
@Controller('status')
export class StatusController {
  @Get()
  status() {
    return { up: true };
  }

  @Get('version')
  version() {
    return { version: '1.4.0' };
  }
}

@Controller('reports')
export class ReportsController {
  @Get()
  list() {
    return { reports: ['daily', 'weekly'] };
  }
}

@Module({
  controllers: [StatusController, ReportsController],
  providers: [ApiKeyStore, { provide: APP_GUARD, useClass: ApiKeyGuard }],
})
export class AppModule {}
