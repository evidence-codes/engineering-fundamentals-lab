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
  UnauthorizedException,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { Observable, map } from 'rxjs';

export interface Order {
  id: number;
  item: string;
}

@Injectable()
export class OrdersService {
  private readonly orders: Order[] = [
    { id: 1, item: 'Keyboard' },
    { id: 2, item: 'Mouse' },
  ];

  findOne(id: number): Order {
    const order = this.orders.find((candidate) => candidate.id === id);
    if (!order) throw new NotFoundException(`order ${id} not found`);
    return order;
  }
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | undefined> }>();
    if (request.headers['x-api-key'] !== 'secret-key') {
      throw new UnauthorizedException('missing or invalid API key');
    }
    return true;
  }
}

@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => ({ data })));
  }
}

@Controller('orders')
@UseGuards(ApiKeyGuard)
@UseInterceptors(EnvelopeInterceptor)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orders.findOne(id);
  }
}

@Module({ controllers: [OrdersController], providers: [OrdersService] })
export class AppModule {}
