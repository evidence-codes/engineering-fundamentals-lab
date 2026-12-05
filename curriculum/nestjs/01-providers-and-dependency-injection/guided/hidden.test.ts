import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Test } from '@nestjs/testing';
import { AppConfig, CURRENCY, PricingModule, PricingService, TAX_RATE } from './solution';

test('the module provides CURRENCY and TAX_RATE tokens', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [PricingModule] }).compile();
  assert.equal(moduleRef.get(CURRENCY), 'EUR');
  assert.equal(moduleRef.get(TAX_RATE), 0.2);
});

test('priceWithTax applies the configured rate and rounds to cents', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [PricingModule] }).compile();
  const pricing = moduleRef.get(PricingService);
  assert.equal(pricing.priceWithTax(100), 120);
  assert.equal(pricing.priceWithTax(9.99), 11.99);
  assert.equal(pricing.currency(), 'EUR');
});

test('TAX_RATE is derived from AppConfig through a factory', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [PricingModule] })
    .overrideProvider(AppConfig).useValue({ taxPercent: 5 })
    .compile();
  assert.equal(moduleRef.get(TAX_RATE), 0.05);
  assert.equal(moduleRef.get(PricingService).priceWithTax(200), 210);
});

test('the service reads the currency from the container', async () => {
  const moduleRef = await Test.createTestingModule({ imports: [PricingModule] })
    .overrideProvider(CURRENCY).useValue('NGN')
    .compile();
  assert.equal(moduleRef.get(PricingService).currency(), 'NGN');
});
