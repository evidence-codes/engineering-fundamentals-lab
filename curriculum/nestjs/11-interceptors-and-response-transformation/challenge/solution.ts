import {
  Controller,
  Get,
  Inject,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  SetMetadata,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { APP_INTERCEPTOR, Reflector } from '@nestjs/core';
import type { Response } from 'express';
import { map, tap, type Observable } from 'rxjs';

export const RAW = 'rawResponse';
/** Marks a handler or controller whose responses must not be wrapped in an envelope. */
export const Raw = () => SetMetadata(RAW, true);

/** The property names that must never leave the API. Tests replace this value. */
export const REDACTED_KEYS = Symbol('REDACTED_KEYS');

/** Sets "X-Response-Time: <n>ms" on every response, including errors. */
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();
    const response = context.switchToHttp().getResponse<Response>();
    const stamp = () => response.setHeader('X-Response-Time', `${Date.now() - started}ms`);
    return next.handle().pipe(tap({ next: stamp, error: stamp }));
  }
}

/** Wraps results as { data }, unless the route is marked @Raw(). undefined becomes null. */
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const raw = this.reflector.getAllAndOverride<boolean>(RAW, [context.getHandler(), context.getClass()]);
    if (raw) return next.handle();
    return next.handle().pipe(map(data => ({ data: data ?? null })));
  }
}

function redact(value: unknown, keys: ReadonlySet<string>): unknown {
  if (Array.isArray(value)) return value.map(item => redact(item, keys));
  if (typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(
      Object.entries(value).filter(([key]) => !keys.has(key)).map(([key, inner]) => [key, redact(inner, keys)]),
    );
  }
  return value;
}

/** Removes the redacted keys at any depth of plain objects and arrays. */
@Injectable()
export class RedactInterceptor implements NestInterceptor {
  private readonly keys: ReadonlySet<string>;

  constructor(@Inject(REDACTED_KEYS) keys: string[]) {
    this.keys = new Set(keys);
  }

  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map(data => redact(data, this.keys)));
  }
}

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  profile: { city: string; apiToken: string };
}

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    { id: 1, name: 'Ada', email: 'ada@example.test', passwordHash: 'h1', profile: { city: 'London', apiToken: 't1' } },
    { id: 2, name: 'Lin', email: 'lin@example.test', passwordHash: 'h2', profile: { city: 'Taipei', apiToken: 't2' } },
  ];

  all(): User[] {
    return this.users;
  }

  async one(id: number): Promise<User | undefined> {
    return this.users.find(user => user.id === id);
  }
}

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  list() {
    return this.users.all();
  }

  @Get(':id')
  async one(@Param('id', ParseIntPipe) id: number) {
    const user = await this.users.one(id);
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  @Get(':id/nickname')
  nickname() {
    return undefined;
  }
}

@Controller('health')
export class HealthController {
  @Raw()
  @Get()
  health() {
    return { status: 'ok' };
  }
}

@Module({
  controllers: [UsersController, HealthController],
  providers: [
    UsersService,
    { provide: REDACTED_KEYS, useValue: ['passwordHash', 'apiToken'] },
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_INTERCEPTOR, useClass: EnvelopeInterceptor },
    { provide: APP_INTERCEPTOR, useClass: RedactInterceptor },
  ],
})
export class AppModule {}
