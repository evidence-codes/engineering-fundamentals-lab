import {
  Body,
  Catch,
  Controller,
  Get,
  HttpException,
  Module,
  Post,
  ValidationPipe,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { IsEmail } from 'class-validator';
import type { Request, Response } from 'express';

export type ErrorCode = 'bad_request' | 'not_found' | 'internal_error';

export interface ErrorBody {
  statusCode: number;
  code: ErrorCode;
  message: string;
  details?: string[];
}

const CODES: Record<number, ErrorCode> = { 400: 'bad_request', 404: 'not_found' };

@Catch()
export class ErrorContractFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    response.status(this.status(exception)).json(this.body(exception));
  }

  private status(exception: unknown): number {
    return exception instanceof HttpException ? exception.getStatus() : 500;
  }

  private body(exception: unknown): ErrorBody {
    if (!(exception instanceof HttpException)) {
      return { statusCode: 500, code: 'internal_error', message: 'Internal server error' };
    }
    const statusCode = exception.getStatus();
    const code: ErrorCode = CODES[statusCode] ?? 'internal_error';
    const payload = exception.getResponse();
    const messages = typeof payload === 'object' && payload !== null && 'message' in payload ? payload.message : undefined;
    if (Array.isArray(messages)) return { statusCode, code, message: 'Validation failed', details: messages.map(String) };
    return { statusCode, code, message: exception.message };
  }
}

export class SubscribeDto {
  @IsEmail()
  email!: string;
}

@Controller('newsletter')
export class NewsletterController {
  @Post()
  subscribe(@Body() dto: SubscribeDto) {
    return { subscribed: dto.email };
  }

  @Get('stats')
  stats(): never {
    throw new TypeError("Cannot read properties of undefined (reading 'count')");
  }
}

@Module({
  controllers: [NewsletterController],
  providers: [
    { provide: APP_PIPE, useValue: new ValidationPipe() },
    { provide: APP_FILTER, useClass: ErrorContractFilter },
  ],
})
export class AppModule {}

export type { Request };
