---
title: An order totals contract
kind: challenge
---

Implement the pricing contract below. All money values are integers in **cents**.

```ts
interface LineItem { sku: string; unitCents: number; quantity: number }
interface PricingOptions { discountPercent?: number; taxPercent?: number }
interface Totals { subtotal: number; discount: number; tax: number; total: number }
```

1. `subtotal(items: readonly LineItem[]): number` — the sum of `unitCents × quantity`. An empty list has a subtotal of `0`.
2. `calculateTotals(items: readonly LineItem[], options?: PricingOptions): Totals`
   - missing options or missing properties default to `0`;
   - `discount = round(subtotal × discountPercent / 100)`;
   - tax is charged on the discounted amount: `tax = round((subtotal − discount) × taxPercent / 100)`;
   - `total = subtotal − discount + tax`.
3. Value rules (throw `RangeError`):
   - `unitCents` must be a non-negative integer and `quantity` a positive integer;
   - each percentage must be a finite number from 0 to 100.

The hidden tests check behaviour **and** the signatures: for example, calling `calculateTotals` with a string percentage must be a *compile* error. Use `Math.round` for rounding.

## Hints

- Concept: the types already describe the shape of the input. Your job is the value layer — ranges and integer-ness — plus a careful default for every missing input.
- Approach: validate each line item while summing, then validate the two percentages, then compute discount, tax and total in that order.
- Mechanism: destructuring with defaults — `{ discountPercent = 0, taxPercent = 0 }: PricingOptions = {}` — handles a missing object *and* missing properties. `Number.isInteger` and `Number.isFinite` reject `NaN` and `Infinity`.
- If a hidden test reports an "Unused '@ts-expect-error' directive", your signature accepts a call it should reject — check that you have not widened a parameter type.

## On success

Your function's contract is enforced at both layers: the compiler rejects wrongly-typed calls, and the function rejects well-typed but invalid values with a precise error.

## Solution notes

The reference solution validates inside the loop that computes the subtotal, so each item is checked exactly once and the error message can name the offending SKU. Percentages are validated by a small local helper because the same rule applies twice; repeating the condition would invite the two copies to drift apart.

Destructuring the options with defaults in the parameter list (`{ discountPercent = 0, taxPercent = 0 }: PricingOptions = {}`) puts the defaults in the contract where callers can see them, and means the body never deals with `undefined`.

**Trade-offs and alternatives.**

- Rounding each component separately means `total` is always exactly `subtotal − discount + tax`, so the receipt adds up. Rounding only the final total would be slightly more precise but could produce a receipt whose lines do not sum to the total — usually a worse outcome for money.
- Throwing `RangeError` suits programmer or configuration errors. If invalid items were *expected* (for example, user input), returning a result union instead of throwing would make failure part of the type, which TypeScript cannot do for exceptions.
- A branded type such as `type Cents = number & { readonly __brand: 'Cents' }` could stop callers passing dollars where cents are expected. It adds ceremony, so reserve it for codebases where unit mix-ups have actually happened.
