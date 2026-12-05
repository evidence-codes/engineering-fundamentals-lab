---
id: ts-01
title: Typed functions and contracts
minutes: 55
prerequisites: []
status: draft
---

## Objectives

- Read a TypeScript function signature as a contract: what callers must provide, what they receive, and what can go wrong.
- Use optional, default and rest parameters deliberately, and explain how each changes the contract.
- Decide when to annotate a return type explicitly and explain what the annotation protects.
- Separate the parts of a contract the compiler can enforce from the parts that need a runtime check, because types are erased before the program runs.

## Recall before reading

- Without looking anything up, write the signature of a function that takes a list of prices and returns their total. What could a caller get wrong?
- What is the difference between a parameter that is optional and one that has a default value?
- If a function is annotated `(n: number) => number`, can a string ever reach it at runtime? Explain your answer.

## Why this matters

Every function is an agreement between the code that calls it and the code inside it. In JavaScript that agreement lives in documentation and in the author's head; in TypeScript a large part of it moves into the signature, where the compiler checks every call site. That is the main reason TypeScript scales to large codebases. But a signature is not the *whole* contract: "the discount is between 0 and 100" or "the list is not empty" cannot be expressed in a type, and no type survives into the running program. Engineers who know exactly where the compiler's guarantee ends write functions that are both convenient to call and impossible to misuse silently.

## Explanation

### The parts of a signature

```ts
function formatPrice(cents: number, currency: string = 'USD', ...flags: string[]): string
```

- **Parameter types** state what callers must pass. Passing a string for `cents` is a compile error at the call site, which is where the mistake was made.
- **Default parameters** (`currency = 'USD'`) make the argument optional for callers *and* guarantee a value inside the function: inside the body, `currency` is `string`, never `undefined`.
- **Optional parameters** (`currency?: string`) also let callers omit the argument, but inside the body the type is `string | undefined` and you must handle the missing case yourself.
- **Rest parameters** (`...flags: string[]`) collect any number of trailing arguments into an array.
- The **return type** states what callers receive.

### Inferred versus annotated return types

TypeScript infers return types, so `function add(a: number, b: number) { return a + b; }` already returns `number`. An explicit annotation adds something different: it is a promise *checked against the body*. If you annotate `: number` and a later edit adds `return undefined` in some branch, the error appears inside the function — at the cause — instead of in some distant caller that now receives `number | undefined`. Annotate return types on exported functions and module boundaries; let inference work for small local helpers.

### `void`, `undefined` and `never`

- `void` means "callers should not use the return value" (typical for callbacks and side-effecting functions).
- `undefined` is a real value a caller may test for.
- `never` means "this function does not return normally" — it always throws or loops forever. A validation helper `function fail(msg: string): never { throw new Error(msg); }` lets the compiler know that code after a call to `fail` is unreachable.

### Function types

Functions are values, so they have types too:

```ts
type PriceRule = (cents: number) => number;
const halfPrice: PriceRule = cents => cents / 2; // parameter type inferred from context
```

When a function is assigned to a known function type, its parameters are *contextually typed* — you do not repeat the annotations.

### What the signature cannot say

The compiler checks types, not values. `percent: number` accepts `-50`, `250`, `NaN` and `Infinity`. It also only checks code it can see: data from `JSON.parse`, an HTTP body or an environment variable arrives at runtime, after all types have been **erased** from the emitted JavaScript. So a complete contract has two layers:

1. the **type** layer, enforced at compile time for every call in your code;
2. the **value** layer (ranges, non-empty lists, integer-ness), enforced by checks inside the function that throw a meaningful error.

Write the second layer with the error class that tells the caller what went wrong: `RangeError` for a value out of range, `TypeError` for a value of the wrong kind.

## Worked example

**Task.** Apply a percentage discount to a price in cents, rounding to whole cents.

```ts
export function applyDiscount(cents: number, percent: number = 0): number {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new RangeError(`cents must be a non-negative integer, got ${cents}`);
  }
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new RangeError(`percent must be between 0 and 100, got ${percent}`);
  }
  return Math.round(cents * (1 - percent / 100));
}
```

**Line-by-line reasoning.**

- `cents: number` and the `: number` return type are the compile-time contract. Calling `applyDiscount('100')` fails at the call site.
- `percent: number = 0` makes the discount optional for callers while guaranteeing a number inside the body. Using `percent?: number` would force an `undefined` check here for no benefit.
- The first check enforces a rule the type cannot express: money in cents is a non-negative integer. `Number.isInteger` also rejects `NaN` and `Infinity`.
- `Number.isFinite(percent)` rejects `NaN`, which would otherwise slip through both comparisons (every comparison with `NaN` is `false`).
- `Math.round` makes the result an integer again, preserving the "cents are integers" invariant for whoever calls us next.

## Guided practice

1. Open the challenge and read the `LineItem` and `Totals` types before writing code. Write down, in a comment, which rules are enforced by those types and which you must check at runtime.
2. Implement `subtotal` first. Run the tests: the behaviour tests for `subtotal` should pass even though the others fail.
3. Implement `calculateTotals` using a default parameter for the options object. Before running, predict what happens if a caller passes `{}` — your defaults must handle each missing property too.
4. Look at the tests named "rejects…": each one corresponds to a value-layer rule. Make sure your error classes match.

## Common mistakes

- **Optional where default was meant.** `rate?: number` pushes `undefined` handling into the body; `rate = 0` states the default in the contract itself.
- **Defaulting the options object but not its properties.** `options = {}` handles a missing object; `{ discountPercent = 0, taxPercent = 0 } = {}` (destructuring with defaults) handles missing *properties*. It is tempting to think the first implies the second.
- **Trusting the type for values.** `percent: number` does not mean "a sensible percentage". The temptation is strong because the code compiles cleanly.
- **Returning `any` or omitting the return annotation on public functions.** The contract then changes silently whenever the body changes.
- **Using `as` to make a call compile.** It moves the doubt from the compiler to production.

## Cross-language connection

Go and Rust also make the signature the primary contract, but they encode *failure* in it: a Go function returns `(value, error)` and a Rust function returns `Result<T, E>`. In TypeScript, a thrown exception is not part of the type, so document which errors a function throws — or, for expected failures, return a union such as `{ ok: true; value: T } | { ok: false; error: string }` (lesson 9 develops this).

## Trace before running

### Which calls compile under `strict`, and what does each compiling call return?

```ts
function label(name: string, prefix?: string, suffix = '!'): string {
  return `${prefix ?? ''}${name}${suffix}`;
}
label('Ada');
label('Ada', 'Dr. ');
label('Ada', undefined, '?');
label();
label('Ada', 'Dr. ', '.', 'extra');
```

**Answer.** `label('Ada')` → `"Ada!"`. `label('Ada', 'Dr. ')` → `"Dr. Ada!"`. `label('Ada', undefined, '?')` → `"Ada?"` — passing `undefined` explicitly to an optional parameter is allowed. `label()` fails with `TS2554: Expected 1-3 arguments, but got 0` because `name` is required. The last call fails with `Expected 1-3 arguments, but got 4`. Inside the body `prefix` is `string | undefined` (hence `??`), while `suffix` is always `string` thanks to its default.

### This compiles. What does it print, and which layer of the contract failed?

```ts
function percentOf(total: number, percent: number): number {
  return (total * percent) / 100;
}
const input = JSON.parse('{"percent": "15"}');
console.log(percentOf(200, input.percent));
```

**Answer.** It prints `30`. `JSON.parse` returns `any`, so the compiler accepts `input.percent` as a `number`. At runtime it is the string `"15"`, and `*` coerces it to a number — so the result happens to be right *this time*. With `+` instead of `*`, string concatenation would have produced nonsense. The type layer could not help because the value arrived at runtime; only a value-layer check (`typeof percent === 'number'`) would catch it.

## Explain-back

- Explain the difference between `rate?: number` and `rate: number = 0`, both for the caller and inside the function body.
- Describe the two layers of a function contract with an example of a rule that belongs in each layer, and explain why type erasure makes the second layer necessary.
- When would you annotate a return type explicitly, and what kind of mistake does that annotation catch earlier?

## Review

- immediate: Write the signature and value checks for `splitBill(totalCents: number, people: number): number[]` from memory. Which rules are type-level and which are value-level?
- 1d: Explain `void`, `undefined` and `never` as return types, with one realistic function for each.
- 7d: Take a function from your own code that receives external data. Identify every rule in its real contract and mark whether the compiler or a runtime check enforces it.
