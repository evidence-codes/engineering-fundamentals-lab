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
    // TODO: return the order or throw NotFoundException
    return this.orders[0];
  }
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // TODO: require x-api-key: secret-key, otherwise throw UnauthorizedException
    return true;
  }
}

@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    // TODO: wrap successful results as { data }
    return next.handle();
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    // TODO: bind the guard, interceptor and ParseIntPipe
    return this.orders.findOne(Number(id));
  }
}

@Module({ controllers: [OrdersController], providers: [OrdersService] })
export class AppModule {}
