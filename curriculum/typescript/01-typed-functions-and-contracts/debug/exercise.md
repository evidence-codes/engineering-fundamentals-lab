---
title: Contracts that lie
kind: debug
---

This module compiles under `strict`, but three of its contracts are wrong. Each one either promises something the body does not deliver or hides a case the caller must handle. Bug reports from production:

1. `averageRating([])` returned `NaN`, and `NaN` was saved to the database as a product rating. **Required:** an empty list is a programming error — throw a `RangeError`.
2. `priceOf(catalog, 'missing-sku')` returned `undefined` even though its signature says `number`, so a caller computed `undefined * 2`. **Required:** the return type must honestly include `undefined`, so callers are forced to handle a missing SKU. (A hidden test checks this at compile time.)
3. `applyDiscount(200, 10)` returned `-1800` instead of `180`. **Required:** `percent` is a percentage from 0 to 100; the result is rounded to whole cents.

Before editing, write one sentence per bug describing which *layer* of the contract failed: the type, the value checks, or the body's arithmetic.

## Hints

- Concept: a signature is a promise checked against the body only as far as the types go. An indexed lookup on a `Record<string, number>` is typed `number` even when the key is absent.
- Approach: fix the signature of `priceOf` first and read the new compiler errors — then decide whether the body or the callers need to change.
- Mechanism: `string | undefined`-style return types make the absence explicit; `values.length === 0` is the precondition for the average; and `percent / 100` converts a percentage to a fraction.

## On success

You found the places where a clean compile hid a broken promise, and made each contract tell the truth — in its type or in an explicit runtime check.

## Solution notes

`averageRating` gains a precondition check before dividing, because dividing by zero in JavaScript does not throw — it quietly produces `NaN` (or `Infinity`), which then flows through every later calculation. Failing loudly at the boundary is the cheapest place to catch it.

`priceOf` changes its return type to `number | undefined`. That single edit moves the responsibility to the right place: every caller now gets a compile error until it handles the missing case. Under `noUncheckedIndexedAccess` the compiler would have reported this automatically; strict mode alone types `catalog[sku]` as `number`.

`applyDiscount` had treated `percent` as a fraction. The fix divides by 100, validates the range and rounds.

**Alternatives.** `priceOf` could throw for unknown SKUs instead. That is reasonable when a missing SKU indicates a bug; returning `undefined` is better when absence is a normal outcome (for example, a search). The choice is part of the contract, so make it deliberately and document it.
