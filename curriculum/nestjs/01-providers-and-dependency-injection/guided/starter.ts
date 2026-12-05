import { Inject, Injectable, Module } from '@nestjs/common';

export const TAX_RATE = 'TAX_RATE';
export const CURRENCY = 'CURRENCY';

@Injectable()
export class AppConfig {
  readonly taxPercent: number = 20;
}

@Injectable()
export class PricingService {
  // TODO: inject TAX_RATE (number) and CURRENCY (string) with @Inject
  constructor() {}

  priceWithTax(net: number): number {
    // TODO
    return net;
  }

  currency(): string {
    // TODO
    return '';
  }
}

@Module({
  providers: [
    AppConfig,
    PricingService,
    // TODO: register CURRENCY with useValue and TAX_RATE with useFactory
  ],
  exports: [PricingService],
})
export class PricingModule {}
