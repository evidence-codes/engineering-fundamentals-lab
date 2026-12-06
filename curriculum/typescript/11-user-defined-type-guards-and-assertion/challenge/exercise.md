---
title: Proving an order is an order
kind: challenge
---

Orders arrive as JSON, so their type is `unknown` until proven otherwise. `isRecord` is written for you as an example. Implement the rest, giving each function the return type that lets the compiler use its result:

- `isOrder(value)` — a **type guard**: `true` only for an object with a non-blank string `id`, a non-negative integer `amountCents`, a `tags` array of strings, and, if `note` is present, a string `note`. Extra properties are allowed.
- `assertOrder(value)` — an **assertion function**: returns normally for an Order, otherwise throws a `TypeError` whose message is `Invalid order: ` followed by the first problem, checked in this order: `expected an object`, `id must be a non-empty string`, `amountCents must be a non-negative integer`, `tags must be an array of strings`, `note must be a string when present`.
- `hasNote(order)` — a type guard proving that `order.note` is a string; true only for a non-blank note.
- `validOrders(values)` — the values that are Orders, in order.

The hidden tests include compile-time contracts: code after your guard and assertion must see an `Order`.

## Hints

- Concept: a type guard's return type `value is Order` tells the compiler what `true` proves; `asserts value is Order` says that returning at all proves it. The compiler trusts both completely, so the runtime check must establish everything the type claims.
- Approach: write one private function that returns the first problem (or `undefined`), and build `isOrder` and `assertOrder` on it so the two can never disagree. Use `isRecord` first, so that you can read properties of the value.
- Mechanism: `function isOrder(value: unknown): value is Order`; `function assertOrder(value: unknown): asserts value is Order`; `order is Order & { note: string }`; `Number.isInteger(value.amountCents)`; `value.tags.every(tag => typeof tag === 'string')`; `values.filter(isOrder)` returns `Order[]` because `filter` understands type guards.

## On success

Code after your checks can trust the type — because the checks earned it.

## Solution notes

The solution keeps a single `orderProblem` function as the source of truth. `isOrder` returns `orderProblem(value) === undefined`, and `assertOrder` throws with the same message, so the guard and the assertion cannot drift apart when the type changes. `isRecord` narrows `unknown` to `Record<string, unknown>`, after which each property can be read and checked with `typeof`, `Number.isInteger` and `Array.isArray`.

The return types are the point of the exercise. With `boolean`, the function works at runtime, but callers learn nothing: `if (isOrder(x))` leaves `x` as `unknown`. With `value is Order`, the true branch sees an `Order`. With `asserts value is Order`, every line after the call does. `filter(isOrder)` uses the overload of `Array.prototype.filter` that accepts a type guard, so `validOrders` returns `Order[]` without a cast. `hasNote` returns `order is Order & { note: string }`, which removes `undefined` from `note` in the true branch.

The compiler checks none of the logic inside a guard. A guard that forgets to check `tags` still type-checks, and code that trusts it will crash on `order.tags.map(...)`. That is why the tests probe every field.
