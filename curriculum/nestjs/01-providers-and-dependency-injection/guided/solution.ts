import { Inject, Injectable, Module } from '@nestjs/common';

export const TAX_RATE = 'TAX_RATE';
export const CURRENCY = 'CURRENCY';

@Injectable()
export class AppConfig {
  readonly taxPercent: number = 20;
}

@Injectable()
export class PricingService {
  constructor(
    @Inject(TAX_RATE) private readonly taxRate: number,
    @Inject(CURRENCY) private readonly currencyCode: string,
  ) {}

  priceWithTax(net: number): number {
    return Math.round(net * (1 + this.taxRate) * 100) / 100;
  }

  currency(): string {
    return this.currencyCode;
  }
}

@Module({
  providers: [
    AppConfig,
    PricingService,
    { provide: CURRENCY, useValue: 'EUR' },
    { provide: TAX_RATE, useFactory: (config: AppConfig) => config.taxPercent / 100, inject: [AppConfig] },
  ],
  exports: [PricingService],
})
export class PricingModule {}
