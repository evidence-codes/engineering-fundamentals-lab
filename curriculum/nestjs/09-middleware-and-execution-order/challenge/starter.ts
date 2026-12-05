import { randomUUID } from 'node:crypto';
import {
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  UseGuards,
  type CanActivate,
  type ExecutionContext,
  type MiddlewareConsumer,
  type NestMiddleware,
  type NestModule,
  Req,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

export interface AccessEntry {
  method: string;
  path: string;
  status: number;
  requestId: string;
}

@Injectable()
export class AccessLog {
  readonly entries: AccessEntry[] = [];
  record(entry: AccessEntry): void {
    this.entries.push(entry);
  }
}

const VALID_ID = /^[A-Za-z0-9-]{8,64}$/;

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    // Reuse a valid incoming x-request-id or generate one; make it visible to handlers and in the response.
    next();
  }
}

@Injectable()
export class AccessLogMiddleware implements NestMiddleware {
  constructor(private readonly log: AccessLog) {}

  use(req: Request, res: Response, next: NextFunction): void {
    // Record method, path, final status and request id once the response has been sent.
    next();
  }
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    return context.switchToHttp().getRequest<Request>().headers['x-api-key'] === 'lab-key';
  }
}

@Controller('api')
export class ApiController {
  private readonly items = ['kettle', 'lamp'];

  @Get('health')
  health() {
    return { ok: true };
  }

  @Get('items')
  @UseGuards(ApiKeyGuard)
  list(@Req() req: Request) {
    return { requestId: req.headers['x-request-id'], items: this.items };
  }

  @Get('items/:id')
  @UseGuards(ApiKeyGuard)
  find(@Param('id', ParseIntPipe) id: number) {
    const item = this.items[id];
    if (item === undefined) throw new NotFoundException(`item ${id} not found`);
    return { id, item };
  }
}

@Controller()
export class RootController {
  @Get('ping')
  ping() {
    return 'pong';
  }
}

@Module({ controllers: [ApiController, RootController], providers: [AccessLog] })
export class AppModule {}
