---
title: The payments that went missing
kind: debug
---

Orders are paid through the payments feature:

- `POST /orders` with `{ "item": "book", "amountCents": 1200 }` returns **201** `{ "id": "o1", "item": "book", "paymentId": "p1" }`.
- `GET /payments` lists every payment taken, including those taken for orders: `[{ "id": "p1", "amountCents": 1200 }]`.

The application boots and creates orders, but `GET /payments` returns an empty list. Someone once "fixed" a dependency error in `OrdersModule`, and that fix is the first defect. Removing it reveals two more. Work through them one at a time and read each boot error before changing anything.

## Hints

- Concept: each module that lists a provider in its `providers` gets its own instance of it; sharing one instance requires one owning module that exports it.
- Approach: find every module that lists `PaymentsService`, decide which one should own it, then make the other module reach it through `imports` and `exports`.
- Mechanism: remove `PaymentsService` from `OrdersModule.providers`; add `imports: [PaymentsModule]` to `OrdersModule`; add `exports: [PaymentsService]` to `PaymentsModule`. After the import step the error message does not change at all — ask yourself what else must be true for an imported module's provider to be visible.

## On success

You found state split across two instances of the same provider, and replaced a local workaround with a real module boundary.

## Solution notes

1. **Duplicate provider.** `OrdersModule` listed `PaymentsService` in its own `providers`, so it had a private instance. `OrdersService` charged that one, while `PaymentsController` listed payments from `PaymentsModule`'s instance — always empty. Nothing failed at boot; the bug appeared only as missing data.
2. **Missing import.** After removing the duplicate, Nest reports that it can't resolve `OrdersService (?)` — `PaymentsService` at index [0] is not available in the `OrdersModule` context. `OrdersModule` must import `PaymentsModule`.
3. **Missing export.** With the import added, the same error remains, because `PaymentsModule` never exported `PaymentsService`. Exporting it makes the single instance available to importers.

This is why the original "fix" was tempting: the resolution error disappeared immediately. The error was the boundary telling the truth — the correct fix was in the module metadata, not in a second registration.
