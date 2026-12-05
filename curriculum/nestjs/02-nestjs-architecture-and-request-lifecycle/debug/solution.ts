import {
  CallHandler,
  CanActivate,
  Controller,
  ExecutionContext,
  Get,
  Injectable,
  Module,
  NestInterceptor,
  NotFoundException,
  Param,
  ParseIntPipe,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface Invoice {
  id: number;
  total: number;
}

@Injectable()
export class InvoicesService {
  private readonly invoices: Invoice[] = [{ id: 1, total: 120 }];

  findOne(id: number): Invoice {
    const invoice = this.invoices.find((candidate) => candidate.id === id);
    if (!invoice) throw new NotFoundException(`invoice ${id} not found`);
    return invoice;
  }
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    return request.headers['x-api-key'] === 'secret-key';
  }
}

@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => ({ data })));
  }
}

@Controller('invoices')
@UseGuards(ApiKeyGuard)
@UseInterceptors(EnvelopeInterceptor)
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.invoices.findOne(id);
  }
}

@Module({ controllers: [InvoicesController], providers: [InvoicesService] })
export class AppModule {}
