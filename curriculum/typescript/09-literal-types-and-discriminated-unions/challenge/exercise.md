---
title: Payment events with a fixed set of shapes
kind: challenge
---

Replace the loose starter types and implement the functions:

- **`CURRENCIES`** and **`Currency`** — the currencies `EUR`, `USD` and `GBP`, with `Currency` derived from the array so that `'JPY'` is not a `Currency` (compile error).
- **`parseCurrency(text)`** — the matching `Currency`, ignoring case and surrounding spaces, or `undefined`.
- **`PaymentEvent`** — a discriminated union on `type`:
  - `authorised` and `captured` with `amountCents`;
  - `refunded` with `amountCents` **and** a required `reason`;
  - `failed` with a `code` of `'card_declined'`, `'insufficient_funds'` or `'expired_card'`, and no amount.

  A refund without a reason, or a failure with any other code, must be a compile error.
- **`assertNever(value)`** — throws; its parameter type is `never`.
- **`balance(events)`** — the money actually held: captured amounts add, refunded amounts subtract, authorisations and failures change nothing.
- **`describe(event)`** — `"authorised 5.00"`, `"captured 12.50"`, `"refunded 3.00 (damaged)"`, `"failed: card declined"` (amounts in units with two decimals; underscores in codes become spaces). Use an exhaustive `switch` ending in `assertNever`.

## Hints

- Concept: literal types make a fixed set of values into a type; a shared literal property lets TypeScript narrow a union to one member.
- Approach: write the types first — `as const` on the array, then one object type per event kind joined with `|`. Then write `switch (event.type)` with one case per kind and `default: return assertNever(event)`.
- Mechanism: `export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const; export type Currency = (typeof CURRENCIES)[number];`; `CURRENCIES.find((c) => c === upper)`; `(cents / 100).toFixed(2)`; `event.code.replaceAll('_', ' ')`.

## On success

Your types now reject impossible events at compile time, and any new event kind will be flagged everywhere it is not handled.

## Solution notes

`as const` keeps the array's literal element types, so `Currency` is `'EUR' | 'USD' | 'GBP'` and stays in sync with the array that `parseCurrency` searches at run time. `CURRENCIES.find(...)` returns `Currency | undefined` directly, so no type assertion is needed.

`PaymentEvent` gives each kind exactly its own fields: a refund's `reason` is required, and a failure has no amount at all, so `balance` cannot accidentally read one. In `balance`, the `switch` lists `authorised` and `failed` explicitly rather than leaving them to a `default`: if a new event kind is added, `assertNever` reports both functions that must decide what it means.

**Pitfall avoided:** `if (event.type !== 'failed') total += event.amountCents` type-checks but adds refunds instead of subtracting them, because the negated check leaves three kinds in play. Positive cases are easier to read correctly.
