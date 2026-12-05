---
id: ts-09
title: Literal types and discriminated unions
minutes: 60
prerequisites: [ts-08]
status: draft
---

## Objectives

- Use literal types (`'card'`, `404`, `true`) and unions of them to describe a fixed set of allowed values.
- Predict when TypeScript widens a literal to `string` or `number` (`let`, object properties, arrays) and prevent it with `const`, annotations or `as const`.
- Derive a union type from a constant array with `as const` and `(typeof X)[number]`, so values and type stay in sync.
- Model data whose shape depends on a kind with a discriminated union, and narrow it with `switch` or `if` on the discriminant.
- Make `switch` statements exhaustive with a `never` check, so adding a variant breaks the build where it is not handled.

## Recall before reading

- From lesson 8: on a union of object types, which properties can you read without narrowing?
- From lesson 7: what does a return type of `never` mean, and when is it assignable to other types?
- From lesson 5: what does `as const` do to an array literal?

## Why this matters

Many values in real systems come from a small, fixed set: payment states, HTTP methods, log levels, currencies. Typing them as `string` lets every typo through. Literal unions turn the set into a type, and discriminated unions go further: they tie each kind of value to the fields that only that kind has — a refund has a reason, a failure has an error code — so it is impossible to read a reason from a successful capture. The payoff comes when the set changes: with an exhaustive `switch`, adding a new state produces a compile error at every place that has not been updated yet, instead of a default branch quietly treating it like something else.

## Explanation

### Literal types and widening

```ts
const method = 'card';     // type 'card' — a const can never change
let other = 'card';        // type string — a let may be reassigned
const charge = { method: 'card' };  // charge.method: string — object properties can change too
```

TypeScript *widens* literals wherever the value could later change. When a widened `string` meets a parameter of type `'card' | 'cash'`, the result is TS2322 *Type 'string' is not assignable to type 'Method'*. Fix it at the declaration: `const`, an annotation (`let method: Method = 'card'`), or `as const` (`{ method: 'card' } as const`).

### Keeping values and types in sync

```ts
export const CURRENCIES = ['EUR', 'USD', 'GBP'] as const;  // readonly ['EUR', 'USD', 'GBP']
export type Currency = (typeof CURRENCIES)[number];       // 'EUR' | 'USD' | 'GBP'
```

`as const` keeps each element's literal type and makes the array readonly. Indexing the array's type with `number` produces the union of its elements. Adding `'JPY'` to the array updates the type automatically, and the array is still available at run time for validation:

```ts
function parseCurrency(text: string): Currency | undefined {
  const upper = text.trim().toUpperCase();
  return CURRENCIES.find((c) => c === upper);
}
```

### Discriminated unions

```ts
export type PaymentEvent =
  | { type: 'captured'; amountCents: number }
  | { type: 'refunded'; amountCents: number; reason: string }
  | { type: 'failed'; code: 'card_declined' | 'expired_card' };
```

Every member has a `type` property with a different literal value — the *discriminant*. Checking it narrows the whole object:

```ts
function describe(event: PaymentEvent): string {
  switch (event.type) {
    case 'captured':
      return `captured ${event.amountCents}`;
    case 'refunded':
      return `refunded ${event.amountCents} (${event.reason})`;   // reason is available here
    case 'failed':
      return `failed: ${event.code}`;
  }
}
```

Outside a narrowed branch, `event.reason` is an error, because most events have no reason. Comparing the discriminant with a value no member has is also an error: TS2367 *This comparison appears to be unintentional because the types … have no overlap* — the compiler catches typos such as `'refund'`.

### Exhaustiveness with `never`

```ts
export function assertNever(value: never): never {
  throw new Error(`unexpected value: ${JSON.stringify(value)}`);
}

switch (event.type) {
  case 'captured': /* … */
  case 'refunded': /* … */
  case 'failed': /* … */
  default:
    return assertNever(event);   // event is never here — every member was handled
}
```

After all cases, nothing is left, so `event` has type `never` and the call type-checks. Add `{ type: 'disputed' }` to the union and this line becomes an error, pointing at the `switch` that needs a new case. A `default` that returns a fallback value gives up that protection: new variants fall into it silently.

## Worked example

**Task.** Compute what a shopping cart should do next from its state.

```ts
type CartState =
  | { status: 'empty' }
  | { status: 'open'; items: number }
  | { status: 'checkout'; items: number; paymentMethod: 'card' | 'cash' }
  | { status: 'paid'; orderId: string };

function nextAction(state: CartState): string {
  switch (state.status) {
    case 'empty':
      return 'Browse products';
    case 'open':
      return state.items > 0 ? `Check out ${state.items} item(s)` : 'Browse products';
    case 'checkout':
      return state.paymentMethod === 'card' ? 'Enter card details' : 'Pay at counter';
    case 'paid':
      return `Track order ${state.orderId}`;
    default:
      return assertNever(state);
  }
}
```

**Reasoning.**

- Each state carries only the fields that make sense for it: there is no `orderId` before payment and no `paymentMethod` while the cart is still open, so impossible combinations cannot be constructed.
- `switch (state.status)` narrows `state` in each case, so field access is checked against the right member.
- The `assertNever` default turns "we added a `'cancelled'` status and forgot this function" into a compile error.

## Guided practice

1. In the challenge, write `CURRENCIES` with and without `as const` and hover over `Currency` each time. What does the type become without it?
2. Define `PaymentEvent` as a discriminated union. Which hidden-test contracts fail if `reason` is optional on every event?
3. Write `describe` with an exhaustive `switch`. Temporarily delete one case and read the error on `assertNever`.

## Common mistakes

- **`let` for a value that must stay a literal.** It widens to `string`; use `const` or an annotation.
- **Constant arrays without `as const`.** The derived type is just `string`.
- **One interface with every property optional** instead of a discriminated union. Nothing ties fields to kinds.
- **A `default` branch that returns a fallback.** New variants are silently mishandled; use `assertNever`.
- **Narrowing with `!==` and forgetting what remains.** `event.type !== 'failed'` still includes refunds.

## Cross-language connection

Rust's `enum` with data (Rust lesson 12) is the same idea built into the language: each variant carries its own fields, and `match` must be exhaustive or the code does not compile — no `assertNever` needed. Go has no sum types; a "kind" field plus optional struct fields, or an interface with a type switch, is the usual substitute, and the compiler does not check exhaustiveness (linters such as `exhaustive` can). TypeScript's discriminated unions sit in between: exhaustiveness is available, but only if you ask for it with `never`.

## Trace before running

### What are the types of `a`, `b`, `c` and `d`?

```ts
const a = 'GET';
let b = 'GET';
const c = { method: 'GET' };
const d = { method: 'GET' } as const;
```

**Answer.** `a: 'GET'`, `b: string`, `c: { method: string }`, `d: { readonly method: 'GET' }`. Only places that cannot change keep the literal type: a `const` variable, and an object or array marked `as const`.

### Which line is an error, and what does `total` add up to for `[{ type: 'captured', amountCents: 500 }, { type: 'refunded', amountCents: 200, reason: 'late' }]`?

```ts
function total(events: PaymentEvent[]): number {
  let sum = 0;
  for (const event of events) {
    if (event.type !== 'failed') sum += event.amountCents;
    // console.log(event.reason);
  }
  return sum;
}
```

**Answer.** As written, nothing is an error, and `total` returns `700`: `event.type !== 'failed'` narrows to captured **or** refunded, both of which have `amountCents`, so the refund is added rather than subtracted. Uncommenting the `console.log` would be TS2339, because outside a narrowed branch most events have no `reason`.

## Explain-back

- Explain when TypeScript keeps a literal type and when it widens it, with one fix for each widening case.
- Explain what makes a union "discriminated" and what narrowing on the discriminant gives you.
- Explain how `assertNever` turns a forgotten case into a compile error, and why a fallback `default` does not.

## Review

- immediate: Write a discriminated union for three kinds of notification, each with its own fields, and an exhaustive `switch` over it.
- 1d: Predict the types of five declarations that mix `let`, `const`, objects and `as const`.
- 7d: Explain to a Rust developer what TypeScript checks and does not check compared with `match`.
- 30d: Find a `switch` with a fallback `default` in your code and decide whether it should be exhaustive.
