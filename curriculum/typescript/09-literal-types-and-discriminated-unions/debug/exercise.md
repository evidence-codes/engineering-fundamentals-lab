---
title: Kinds that slipped through
kind: debug
---

Four helpers around payments and subscriptions:

- `chargeAll(amounts)` — one card charge per amount, using `charge`.
- `refundReasons(events)` — the reasons of all refund events, in order.
- `heldCents(events)` — captured amounts minus refunded amounts.
- `statusLabel(status)` — `"Active"`, `"Paused"` or `"Cancelled"`.

Two do not compile. Two compile and give wrong answers for one kind of value each.

## Hints

- Concept: `let` widens a literal to `string`; comparing a discriminant with a value no member has is reported; a negated check narrows to *everything else*; a fallback `default` swallows variants it was not written for.
- Approach: fix the widening at the declaration. Read the TS2367 message to see which literals exist. For the two wrong answers, list which union members reach each branch.
- Mechanism: `const method = 'card'` (or `let method: Method = 'card'`); `event.type === 'refunded'`; a `switch` on `event.type` that adds captures and subtracts refunds; a `case 'paused'` and `default: return assertNever(status)`.

## On success

You fixed four bugs that literal and discriminated union types either catch at compile time — or would catch, once the code asks them to.

## Solution notes

1. **TS2322 in `chargeAll`.** `let method = 'card'` has type `string`, because a `let` can be reassigned; `charge` needs a `Method`. `const` (or an annotation) keeps the literal type.
2. **TS2367 in `refundReasons`.** `'refund'` is not one of the event types, so the comparison can never be true; TypeScript reports it, and because the branch is unreachable, `event` is `never` inside it (hence the follow-on error about `reason`). The discriminant is `'refunded'`.
3. **`heldCents`** used `event.type !== 'failed'`, which narrows to captured *and* refunded events — both have `amountCents`, so it compiled and added refunds. Handling each kind explicitly subtracts them.
4. **`statusLabel`** handled `'cancelled'` and sent everything else to a fallback `default`, so `'paused'` was labelled `"Active"`. Listing every case and ending with `assertNever` labels `'paused'` correctly — and makes the next new status a compile error here.
