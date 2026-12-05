import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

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

const BULK_QUANTITY = 10;
const BULK_DISCOUNT = 0.1;

@Injectable()
export class OrdersService {
  private readonly orders = new Map<number, Order>();
  private nextId = 1;

  constructor(
    private readonly catalog: CatalogService,
    private readonly inventory: InventoryService,
  ) {}

  place(sku: string, quantity: number): Order {
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new InvalidQuantityError('quantity must be a whole number of at least 1');
    }
    const price = this.catalog.priceCents(sku);
    if (price === undefined) throw new UnknownProductError(`unknown product ${sku}`);
    const available = this.inventory.available(sku);
    if (available < quantity) throw new OutOfStockError(`only ${available} ${sku} available`);

    this.inventory.reserve(sku, quantity);
    const gross = price * quantity;
    const totalCents = quantity >= BULK_QUANTITY ? Math.round(gross * (1 - BULK_DISCOUNT)) : gross;
    const order = { id: this.nextId++, sku, quantity, totalCents };
    this.orders.set(order.id, order);
    return order;
  }

  find(id: number): Order | undefined {
    return this.orders.get(id);
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  place(@Body() body: { sku: string; quantity: number }) {
    try {
      return this.orders.place(body.sku, body.quantity);
    } catch (error) {
      if (error instanceof InvalidQuantityError) throw new BadRequestException(error.message);
      if (error instanceof UnknownProductError) throw new NotFoundException(error.message);
      if (error instanceof OutOfStockError) throw new ConflictException(error.message);
      throw error;
    }
  }

  @Get(':id')
  find(@Param('id', ParseIntPipe) id: number) {
    const order = this.orders.find(id);
    if (!order) throw new NotFoundException(`order ${id} not found`);
    return order;
  }
}

@Module({
  controllers: [OrdersController],
  providers: [CatalogService, InventoryService, OrdersService],
})
export class AppModule {}
