import {
  Controller,
  Get,
  Post,
  Injectable,
  Module,
  Query,
  UseInterceptors,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import type { Request, Response } from 'express';
import { of, tap, type Observable } from 'rxjs';

/** Responses kept in memory, keyed by request URL. */
@Injectable()
export class ResponseCache {
  readonly entries = new Map<string, unknown>();
}

/** Serves repeated GET requests for the same URL (path and query) from the cache. Other methods always run. */
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(private readonly cache: ResponseCache) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.method !== 'GET') return next.handle();
    const key = request.originalUrl;
    if (this.cache.entries.has(key)) return of(this.cache.entries.get(key));
    return next.handle().pipe(tap(value => this.cache.entries.set(key, value)));
  }
}

/** Adds "X-Api-Version: 2" to every response. */
@Injectable()
export class VersionInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    context.switchToHttp().getResponse<Response>().setHeader('X-Api-Version', '2');
    return next.handle();
  }
}

@Injectable()
export class RatesService {
  calls = 0;
  private readonly rates: Record<string, number> = { EUR: 0.92, USD: 1, GBP: 0.79 };

  async rate(currency: string) {
    this.calls += 1;
    return { currency, rate: this.rates[currency] ?? null, computation: this.calls };
  }
}

@UseInterceptors(CacheInterceptor)
@Controller('rates')
export class RatesController {
  constructor(private readonly rates: RatesService) {}

  @Get()
  rate(@Query('currency') currency = 'USD') {
    return this.rates.rate(currency.toUpperCase());
  }

  /** Forces a new computation; must never be answered from the cache. */
  @Post('recompute')
  recompute(@Query('currency') currency = 'USD') {
    return this.rates.rate(currency.toUpperCase());
  }
}

@Module({
  controllers: [RatesController],
  providers: [ResponseCache, RatesService, { provide: APP_INTERCEPTOR, useClass: VersionInterceptor }],
})
export class AppModule {}
