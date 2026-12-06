import {
  Body,
  Catch,
  Controller,
  ForbiddenException,
  Get,
  HttpException,
  Injectable,
  Module,
  Param,
  Post,
  ValidationPipe,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import type { Request, Response } from 'express';

/** Errors the domain raises on purpose. Their messages are safe to show to clients. */
export class DomainError extends Error {}
export class NotFoundError extends DomainError {}
export class ConflictError extends DomainError {}

/** The only error shape this API ever sends. */
export interface ErrorBody {
  statusCode: number;
  code: string;
  message: string;
  path: string;
  details?: string[];
}

/** Unexpected errors, kept for operators. Clients never see these messages. */
@Injectable()
export class ErrorLog {
  readonly records: Array<{ path: string; error: unknown }> = [];
}

const CODES: Record<number, string> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'unprocessable',
  429: 'too_many_requests',
};

export function codeFor(status: number): string {
  return CODES[status] ?? (status < 500 ? 'client_error' : 'internal_error');
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly log: ErrorLog) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const body = this.toBody(exception, request.originalUrl);
    if (body.statusCode >= 500) this.log.records.push({ path: request.originalUrl, error: exception });
    response.status(body.statusCode).json(body);
  }

  private toBody(exception: unknown, path: string): ErrorBody {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const payload = exception.getResponse();
      const messages = typeof payload === 'object' && payload !== null && 'message' in payload ? payload.message : undefined;
      if (Array.isArray(messages)) {
        return { statusCode: status, code: codeFor(status), message: 'Validation failed', path, details: messages.map(String) };
      }
      return { statusCode: status, code: codeFor(status), message: exception.message, path };
    }
    if (exception instanceof NotFoundError) return { statusCode: 404, code: 'not_found', message: exception.message, path };
    if (exception instanceof ConflictError) return { statusCode: 409, code: 'conflict', message: exception.message, path };
    return { statusCode: 500, code: 'internal_error', message: 'Internal server error', path };
  }
}

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty()
  sku!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

@Injectable()
export class OrdersService {
  private readonly orders = new Map<string, { id: string; sku: string; quantity: number }>([
    ['o-1', { id: 'o-1', sku: 'kettle', quantity: 1 }],
  ]);

  find(id: string) {
    const order = this.orders.get(id);
    if (!order) throw new NotFoundError(`Order ${id} does not exist`);
    return order;
  }

  create(dto: CreateOrderDto) {
    if ([...this.orders.values()].some(order => order.sku === dto.sku)) {
      throw new ConflictError(`An order for ${dto.sku} already exists`);
    }
    const order = { id: `o-${this.orders.size + 1}`, ...dto };
    this.orders.set(order.id, order);
    return order;
  }

  report(): never {
    throw new Error('connect ECONNREFUSED 10.0.3.7:5432');
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get('report')
  report() {
    return this.orders.report();
  }

  @Get('archive')
  archive() {
    throw new ForbiddenException('The archive is read-only today');
  }

  @Get(':id')
  find(@Param('id') id: string) {
    return this.orders.find(id);
  }

  @Post()
  create(@Body() dto: CreateOrderDto) {
    return this.orders.create(dto);
  }
}

@Module({
  controllers: [OrdersController],
  providers: [
    OrdersService,
    ErrorLog,
    { provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true }) },
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
  ],
})
export class AppModule {}
