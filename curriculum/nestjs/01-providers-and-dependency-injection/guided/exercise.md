---
title: Configuration through tokens
kind: guided
---

`PricingService` should calculate a price with tax: `priceWithTax(net)` returns `net * (1 + taxRate)`, rounded to 2 decimal places, and `currency()` returns the configured currency code.

The tax rate and the currency are **not** classes, so they must be injected by token. Complete the starter:

1. Register `{ provide: CURRENCY, useValue: 'EUR' }` in `PricingModule`.
2. Register `TAX_RATE` with **`useFactory`**: the factory receives the `AppConfig` instance (already a provider) through `inject: [AppConfig]` and returns `config.taxPercent / 100`.
3. Inject both into `PricingService` with `@Inject(TOKEN)` on its constructor parameters.

Do not hard-code the tax rate in the service: the tests replace `AppConfig` and the currency to check that the values come from the container.

## Hints

- Concept: a `string` or `number` parameter has no runtime class for Nest to read from metadata, so it needs an explicit token.
- Approach: first register the providers in the module, then add `@Inject(...)` to each constructor parameter, then implement the two methods.
- Mechanism: a factory provider looks like `{ provide: TAX_RATE, useFactory: (config: AppConfig) => ..., inject: [AppConfig] }`; injection is `constructor(@Inject(TAX_RATE) private readonly taxRate: number) {}`.

## On success

You supplied non-class configuration through the container, so tests and environments can change it without touching the service.

## Solution notes

`CURRENCY` is a plain value, so `useValue` is the right form. `TAX_RATE` is *derived* from another provider, so `useFactory` with `inject: [AppConfig]` lets Nest build `AppConfig` first and pass it in; changing `AppConfig` (as the tests do with `overrideProvider`) automatically changes the rate. The service only declares `@Inject(TAX_RATE) taxRate: number` and never knows where the value came from.

Rounding uses `Math.round(value * 100) / 100`. For real money, integer cents (as in the TypeScript track's lesson 1) avoid floating-point surprises; here the value is a display price.

**Alternative.** `@nestjs/config` provides `ConfigService` and `registerAs` for the same pattern at scale; lesson 14 covers it. The underlying mechanism is exactly these token providers.
