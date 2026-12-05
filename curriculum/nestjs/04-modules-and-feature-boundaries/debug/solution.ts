import { Body, Controller, Get, HttpCode, Injectable, Module, Post } from '@nestjs/common';

export interface Payment {
  id: string;
  amountCents: number;
}

@Injectable()
export class PaymentsService {
  private readonly payments: Payment[] = [];

  charge(amountCents: number): Payment {
    const payment = { id: `p${this.payments.length + 1}`, amountCents };
    this.payments.push(payment);
    return payment;
  }

  list(): Payment[] {
    return [...this.payments];
  }
}

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  list() {
    return this.payments.list();
  }
}

@Injectable()
export class OrdersService {
  private nextId = 1;

  constructor(private readonly payments: PaymentsService) {}

  place(item: string, amountCents: number) {
    const payment = this.payments.charge(amountCents);
    return { id: `o${this.nextId++}`, item, paymentId: payment.id };
  }
}

@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @HttpCode(201)
  create(@Body() body: { item: string; amountCents: number }) {
    return this.orders.place(body.item, body.amountCents);
  }
}

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}

@Module({
  imports: [PaymentsModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}

@Module({ imports: [OrdersModule, PaymentsModule] })
export class AppModule {}
