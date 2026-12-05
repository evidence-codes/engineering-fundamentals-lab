import { Body, Controller, Get, Injectable, Module, Param, ParseIntPipe, Post } from '@nestjs/common';

export class InvalidQuantityError extends Error {}
export class UnknownProductError extends Error {}
export class OutOfStockError extends Error {}

export interface Order {
  id: number;
  sku: string;
  quantity: number;
  totalCents: number;
}

@Injectable()
export class CatalogService {
  private readonly prices = new Map<string, number>([
    ['pen', 150],
    ['notebook', 400],
    ['lamp', 2500],
  ]);

  priceCents(sku: string): number | undefined {
    return this.prices.get(sku);
  }
}

@Injectable()
export class InventoryService {
  private readonly stock = new Map<string, number>([
    ['pen', 100],
    ['notebook', 5],
    ['lamp', 0],
  ]);

  available(sku: string): number {
    return this.stock.get(sku) ?? 0;
  }

  reserve(sku: string, quantity: number): void {
    const available = this.available(sku);
    if (quantity > available) throw new Error(`cannot reserve ${quantity} ${sku}: ${available} available`);
    this.stock.set(sku, available - quantity);
  }
}

@Injectable()
export class OrdersService {
  place(sku: string, quantity: number): Order {
    throw new Error('not implemented');
  }

  find(id: number): Order | undefined {
    return undefined;
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  place(@Body() body: { sku: string; quantity: number }) {
    return this.orders.place(body.sku, body.quantity);
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    return this.orders.find(id);
  }
}

@Module({
  controllers: [OrdersController],
  providers: [CatalogService, InventoryService, OrdersService],
})
export class AppModule {}
