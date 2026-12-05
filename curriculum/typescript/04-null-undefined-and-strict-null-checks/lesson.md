---
id: ts-04
title: Null, undefined, and strict null checks
minutes: 55
prerequisites: [ts-03]
status: draft
---

## Objectives

- Explain what `strictNullChecks` changes, and the difference between `null`, `undefined`, an optional property (`x?: T`) and a union with `undefined`.
- Narrow nullable values with `=== undefined`, `!= null`, `typeof`, optional chaining (`?.`) and early returns.
- Choose `??` over `||` when `0`, `''` or `false` are valid values.
- Recognise the non-null assertion `!` as an unchecked promise, and replace it with real narrowing.

## Recall before reading

- From lesson 3: what does a type say about a value, and what does it *not* say?
- In JavaScript, which values are falsy? List as many as you can.
- Where in an application you know does a value "sometimes not exist"? How did the code signal that?

## Why this matters

`Cannot read properties of undefined` is one of the most common production errors in JavaScript. With `strictNullChecks` (part of `strict`), TypeScript tracks `null` and `undefined` as separate types, so a value that might be missing cannot be used until the code proves it is present. That turns a whole category of runtime crashes into compile errors at the exact line that assumes too much. The type system only helps if you use it honestly, though: the `!` operator and careless `||` defaults reintroduce exactly the bugs strict mode removes.

## Explanation

### Two "empty" values

- `undefined` is what JavaScript produces for missing things: unset variables, absent properties, missing arguments, `Map.get` misses, functions without `return`.
- `null` is an explicit "no value" that code assigns on purpose — common in JSON and databases.

Under `strictNullChecks`, `string` contains neither. You opt in with a union: `string | null`, `string | undefined`, or both.

### Optional properties and parameters

```ts
interface User {
  name: string;
  nickname?: string;            // may be absent; reading it gives string | undefined
  deletedAt: Date | null;       // always present, explicitly nullable
}

function greet(name: string, greeting?: string) { ... }   // greeting: string | undefined
```

`nickname?: string` and `nickname: string | undefined` differ: the first allows the property to be missing from the object; the second requires the key to exist (with `exactOptionalPropertyTypes` the compiler distinguishes them even more strictly).

### Narrowing

TypeScript follows control flow. After a check, the type in that branch is narrower:

```ts
function label(user: User): string {
  if (user.nickname === undefined) {
    return user.name;               // nickname: undefined here
  }
  return user.nickname.toUpperCase();   // nickname: string here
}
```

Useful checks:

- `x === undefined` / `x === null` — exact.
- `x != null` (loose) — true for anything except `null` and `undefined`; the one place loose equality is idiomatic.
- `typeof x === 'string'` — narrows unions of primitives.
- **Truthiness** (`if (x)`) also excludes `0`, `''`, `false` and `NaN`. Use it only when those values should be treated as missing.

### Optional chaining and nullish coalescing

```ts
const city = user.address?.city;        // undefined if address is null/undefined
const retries = settings.retries ?? 3;  // 3 only if retries is null/undefined
const retriesBug = settings.retries || 3;  // 3 also when retries is 0!
```

`?.` stops and produces `undefined` when the left side is `null` or `undefined`. `??` falls back only for `null`/`undefined`; `||` falls back for every falsy value. A configured `0` (zero retries, a free price, an empty prefix) is the classic `||` bug.

### The non-null assertion

```ts
const first = items[0]!.id;   // "trust me, it exists"
```

`!` removes `null | undefined` from a type **without any runtime check**. If you are wrong, you get the same `TypeError` strict mode was meant to prevent. Prefer narrowing, a default, or a thrown error with a clear message:

```ts
const first = items[0];
if (first === undefined) throw new Error('expected at least one item');
```

Note that `items[0]` is typed `Item`, not `Item | undefined`, unless `noUncheckedIndexedAccess` is enabled — array indexing is a known gap in the default checks.

### Absent versus invalid

A function that *might* return nothing should say so in its return type (`T | undefined`) and let the caller decide. Reserve exceptions for inputs that are wrong. `parseOptionalInt(undefined)` returning `undefined` and `parseOptionalInt('abc')` throwing are two different contracts, and both are honest.

## Worked example

**Task.** Show a shipping label line: the city if the customer has an address with a city, otherwise "Collect in store". Discounts may be `0`.

```ts
interface Customer {
  name: string;
  address?: { city?: string | null };
  discountPercent?: number;
}

export function shippingLine(customer: Customer): string {
  const city = customer.address?.city;
  return city ? `Ship to ${city}` : 'Collect in store';
}

export function discountOf(customer: Customer): number {
  return customer.discountPercent ?? 10;
}
```

**Reasoning.**

- `customer.address?.city` has type `string | null | undefined`: absent address, absent city or explicit `null` all collapse to "no city".
- Truthiness is correct in `shippingLine` because an empty city name `''` should also mean "no city".
- In `discountOf`, `0` is a valid, deliberate discount, so `??` is required; `||` would turn a free-of-discount customer into a 10% one.
- Neither function uses `!`: every possibly missing value is handled.

## Guided practice

1. Before opening the challenge, write down which of its inputs can be `0`, `''`, `null` or `undefined`, and what each should produce.
2. Implement `retryCount` with `||` first, run the tests, and read which case fails. Then switch to `??`.
3. For `findCity`, write the return type before the body. The hidden tests check at compile time that the result cannot be used as a plain `string` without narrowing.

## Common mistakes

- **`||` for defaults when `0`, `''` or `false` are valid.** Use `??`.
- **`!` to silence an error.** It moves the crash to runtime.
- **Truthiness checks on numbers.** `if (count)` skips `0`.
- **Hiding absence in the return type.** A function that can find nothing should return `T | undefined`, not a fake value of type `T`.
- **Assuming array indexing is checked.** `arr[0]` is typed as present even for an empty array unless `noUncheckedIndexedAccess` is on.

## Cross-language connection

Go has no `undefined`: every type has a zero value (Go lesson 4), and "missing" is usually expressed with a second return value (`value, ok := m[key]`) or a pointer that can be `nil`. Rust has no `null` at all: `Option<T>` is an ordinary enum that must be matched before use (Rust lesson 13), so the compiler enforces exactly the discipline `strictNullChecks` encourages. TypeScript's `T | undefined` is the closest of the three to Rust's `Option<T>`, but `!` and `any` can still bypass it.

## Trace before running

### What does each line print?

```ts
const settings: { retries?: number; label?: string } = { retries: 0, label: '' };
console.log(settings.retries || 3);
console.log(settings.retries ?? 3);
console.log(settings.label || 'none');
console.log(settings.label ?? 'none');
console.log((settings as { missing?: { x: number } }).missing?.x);
```

**Answer.** `3`, `0`, `none`, an empty line (`''`), and `undefined`. `||` treats `0` and `''` as missing; `??` only treats `null` and `undefined` as missing. Optional chaining on an absent object produces `undefined` instead of throwing.

### Which lines does `tsc --strict` reject?

```ts
function len(value: string | null): number {
  return value.length;
}
function first(values: string[]): string {
  return values[0];
}
function upper(value?: string): string {
  return value!.toUpperCase();
}
```

**Answer.** Only `len`: *'value' is possibly 'null'* (TS18047). `first` compiles because array indexing is not checked by default (it returns `undefined` at runtime for an empty array). `upper` compiles because `!` tells the compiler to trust you — and throws a `TypeError` when called without an argument. Two of the three are runtime bugs that strict mode alone does not catch.

## Explain-back

- Explain the difference between `null`, `undefined`, `x?: T` and `x: T | undefined`, and when you would use each.
- Explain when `??` and `||` give different results, with an example where the difference is a bug.
- Explain why the non-null assertion is dangerous and what you would write instead.

## Review

- immediate: From memory, write a function that reads an optional numeric setting with a default where `0` is valid.
- 1d: Predict the output of five expressions mixing `?.`, `??` and `||` with `0`, `''`, `null` and `undefined`.
- 7d: Explain how Rust's `Option<T>` and Go's `value, ok` pattern express the same idea as `T | undefined`.
- 30d: Search a codebase you know for `!` assertions and `|| default` patterns, and decide which ones hide bugs.
