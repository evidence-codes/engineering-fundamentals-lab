---
title: Migrating to strict null checks
kind: debug
---

This module was written before `strict` was turned on. Its intended behaviour:

- `couponCode(order)` — the coupon in upper case, or `'NONE'` when there is no coupon.
- `noteLength(order)` — the length of the notes, or `0` when notes are `null`.
- `quantityOrDefault(order)` — the quantity, defaulting to `1` only when it is not set. A quantity of `0` (a cancelled line) stays `0`.
- `firstOrderId(orders)` — the id of the first order, or `'none'` for an empty list.

Two functions no longer compile. The other two compile but break the contract at runtime. Fix all four without using `!` and without changing the `Order` interface.

## Hints

- Concept: the compiler can only flag values whose *types* admit `null` or `undefined`; falsy values and the `!` operator are invisible to it.
- Approach: fix the two compile errors by handling the missing case explicitly, then run the tests and look at which inputs fail in the two functions that compiled.
- Mechanism: `order.coupon?.toUpperCase() ?? 'NONE'`; `order.notes?.length ?? 0`; `||` treats `0` as missing but `??` does not; `orders[0]` is `undefined` for an empty array even though its type says `Order`.

## On success

You removed two compile-time and two runtime null bugs — and saw that strict mode catches only the ones whose types admit `null` or `undefined`.

## Solution notes

1. **`couponCode`** (TS18048: *'order.coupon' is possibly 'undefined'*). Optional chaining with a `??` default states both cases.
2. **`noteLength`** (TS18047: *possibly 'null'*). `order.notes?.length ?? 0` handles `null`; an explicit `if (order.notes === null) return 0;` is equally clear.
3. **`quantityOrDefault`** compiled but turned a cancelled line (`0`) into `1`, because `||` treats `0` as missing. `??` defaults only when the property is absent.
4. **`firstOrderId`** used `orders[0]!.id`. The `!` told the compiler the first element exists; for an empty array that is false and the function threw `TypeError`. Reading `orders[0]` into a variable and checking `=== undefined` (or `orders[0]?.id ?? 'none'`) is honest about the empty case.

Enabling `noUncheckedIndexedAccess` would make defect 4 a compile error too, because `orders[0]` would then have type `Order | undefined`.
