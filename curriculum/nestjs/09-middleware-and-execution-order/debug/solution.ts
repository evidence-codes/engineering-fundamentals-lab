import { randomUUID } from 'node:crypto';
import { Controller, Get, Injectable, Module, type MiddlewareConsumer, type NestMiddleware, type NestModule } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class AuditLog {
  readonly entries: string[] = [];
  record(entry: string): void {
    this.entries.push(entry);
  }
}

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const id = randomUUID();
    req.headers['x-request-id'] = id;
    res.setHeader('x-request-id', id);
    next();
  }
}

@Injectable()
export class AuditMiddleware implements NestMiddleware {
  constructor(private readonly audit: AuditLog) {}

  use(req: Request, _res: Response, next: NextFunction): void {
    this.audit.record(`${req.method} ${req.originalUrl} ${String(req.headers['x-request-id'])}`);
    next();
  }
}

@Injectable()
export class MaintenanceMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    if (req.headers['x-maintenance'] === 'on') {
      res.status(503).json({ message: 'down for maintenance' });
      return;
    }
    next();
  }
}

@Controller('admin')
export class AdminController {
  @Get('users')
  users() {
    return ['ada', 'lin'];
  }

  @Get('stats')
  stats() {
    return { users: 2 };
  }
}

@Controller('public')
export class PublicController {
  @Get('status')
  status() {
    return { ok: true };
  }
}

@Module({ controllers: [AdminController, PublicController], providers: [AuditLog] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(MaintenanceMiddleware, RequestIdMiddleware, AuditMiddleware).forRoutes(AdminController);
  }
}
