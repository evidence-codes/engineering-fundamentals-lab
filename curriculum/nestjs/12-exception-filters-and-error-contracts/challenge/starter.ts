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

/** The error code for an HTTP status: see the exercise for the table. */
export function codeFor(status: number): string {
  throw new Error('not implemented');
}

/**
 * Turns every exception into an ErrorBody. Register it so that it catches everything,
 * everywhere, and record unexpected errors (status 500) in ErrorLog.
 */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  constructor(private readonly log: ErrorLog) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(500).json({ statusCode: 500, code: 'internal_error', message: 'Internal server error', path: '' });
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
  ],
})
export class AppModule {}
