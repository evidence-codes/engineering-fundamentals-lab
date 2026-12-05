---
id: ts-10
title: Narrowing with typeof, in, and equality
minutes: 60
prerequisites: [ts-09]
status: draft
---

## Objectives

- Narrow a union with `typeof`, `Array.isArray`, `instanceof`, the `in` operator and equality checks, and say which runtime check produces which compile-time narrowing.
- Narrow an `unknown` value step by step before using it.
- Avoid the classic traps: `typeof null === 'object'`, `typeof [] === 'object'`, truthiness checks that also reject `0` and `''`, and `typeof x === 'number'` accepting `NaN`.
- Explain why narrowing is only as reliable as the runtime check behind it.

## Recall before reading

- From lesson 4: what does `strictNullChecks` force you to do before calling a method on `string | undefined`?
- From lesson 8: on a value of type `A | B`, which properties can you access without any check?
- From lesson 9: how does checking `event.type === 'refunded'` change the type of `event`?

## Why this matters

A union type says "this value is one of several things". Before you can use what is specific to one of them — a string's `.trim()`, an array's `.length`, a rectangle's `width` — your code has to *find out* which one it has. TypeScript follows your ordinary JavaScript checks through `if`, `switch`, `return` and `&&`, and narrows the type inside each branch. This is called **control-flow analysis**. It is how you handle values from configuration, JSON and APIs without casts. But TypeScript only believes the check you wrote: if the check is wrong at runtime (truthiness that rejects `0`, `typeof` that lets `NaN` through), the types still look fine and the bug ships.

## Explanation

### `typeof` for primitives

```ts
function pad(value: string | number): string {
  if (typeof value === 'number') {
    return value.toFixed(2);     // value: number
  }
  return value.padStart(8);      // value: string — the number case returned
}
```

`typeof` returns one of `'string'`, `'number'`, `'bigint'`, `'boolean'`, `'symbol'`, `'undefined'`, `'function'` and `'object'`. Two answers surprise people, and TypeScript models both:

- `typeof null === 'object'`. On `string[] | null`, the check `typeof x === 'object'` narrows to `string[] | null`, not `string[]` — so `x.length` is still an error (*'x' is possibly 'null'*).
- `typeof [] === 'object'`. Use `Array.isArray(x)` to recognise arrays; TypeScript narrows on it.

### Equality and truthiness

```ts
function retries(value: number | undefined): number {
  if (value === undefined) return 3;   // value: number afterwards
  return value;
}
```

`=== undefined`, `=== null` and `!== null` narrow exactly. `x == null` matches both `null` and `undefined`, and it is the one common use of `==`. Comparing with a literal narrows to that literal, and comparing two values narrows both to their common type:

```ts
function same(a: string | number, b: string | boolean) {
  if (a === b) { a.toUpperCase(); }   // both narrowed to string
}
```

A **truthiness** check (`if (value)`) also narrows away `null` and `undefined` — but it also rejects `0`, `NaN`, `''` and `false`. TypeScript accepts `if (!value) return 3;` on `number | undefined`, and then a configured `0` silently becomes `3`. Use truthiness only when every falsy value really should take the same branch.

### `in` for object shapes without a discriminant

```ts
type Circle = { radius: number };
type Rect = { width: number; height: number };

function area(shape: Circle | Rect): number {
  if ('radius' in shape) return Math.PI * shape.radius ** 2;   // shape: Circle
  return shape.width * shape.height;                           // shape: Rect
}
```

`'radius' in shape` narrows to the union members that declare `radius`. Prefer a discriminant property (lesson 9) when you design the type; use `in` when you receive shapes you do not control.

### `instanceof` for classes

`value instanceof Date` narrows to `Date`. It checks the prototype chain, so it works for classes, not for interfaces or type aliases — those do not exist at runtime.

### Narrowing `unknown`

`unknown` (lesson 3) allows nothing until you narrow it:

```ts
function toPort(raw: unknown): number | undefined {
  if (typeof raw === 'string') raw = Number(raw);
  if (typeof raw !== 'number' || !Number.isInteger(raw)) return undefined;
  return raw >= 1 && raw <= 65535 ? raw : undefined;
}
```

Note that `typeof raw === 'number'` lets `NaN` and `Infinity` through: the **type** check does not validate the **value**. Range and integrity checks (`Number.isFinite`, `Number.isInteger`, bounds) are still your job.

### What narrowing does not do

Narrowing is local to the code that performs the check. Inside a callback, TypeScript keeps the narrowing of a `const`, and (since TypeScript 5.4) of a `let` that is not assigned again after the callback is created; otherwise the callback sees the declared type. A check inside a helper function narrows its caller only when the helper's return type is a **type predicate**. Since TypeScript 5.5, the compiler infers one for a helper as simple as `(v: Setting) => typeof v === 'string'`, but not for `const isWord = (v: Setting) => typeof v === 'string' && v.length > 0`: a `false` result does not prove that `v` is not a string, so that helper returns a plain `boolean`, and `if (isWord(v)) v.toUpperCase()` is still an error. Lesson 11 shows how to write **type guards** and **assertion functions** so that narrowing can cross a function call.

## Worked example

**Task.** A configuration value read from JSON may be a number of seconds, a string such as `"30s"` or `"500ms"`, or `null` for "use the default". Convert it to milliseconds.

```ts
type Duration = number | string | null;

function toMs(value: Duration, fallbackMs: number): number | undefined {
  if (value === null) return fallbackMs;                 // not `!value`: 0 means "no delay"
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? value * 1000 : undefined;
  }
  const match = /^(\d+)(ms|s)$/.exec(value.trim());      // value: string here
  if (!match) return undefined;
  return match[2] === 's' ? Number(match[1]) * 1000 : Number(match[1]);
}
```

**Reasoning.**

- Each check removes one member from the union, so after the `null` and `number` branches return, TypeScript knows `value` is a `string` — no cast needed.
- `value === null` keeps `0` as a meaningful setting; `!value` would have turned it into the fallback.
- `typeof value === 'number'` is followed by a value check, because `NaN` and `Infinity` are numbers too.

## Guided practice

1. In the challenge, write `kindOf` for `string | number | boolean | string[] | null`. In which order must the `null` and array checks come, and why can `typeof` alone not tell them apart?
2. Write `formatSetting` and make sure `0`, `''` and `false` are formatted, not treated as missing.
3. Write `parseSetting(raw: unknown)`. Which value can pass `typeof raw === 'number'` but should still be rejected?

## Common mistakes

- **`typeof x === 'object'` to mean "an object or array".** It is also true for `null`.
- **Truthiness instead of an explicit check.** `if (!count)` treats `0` like `undefined`.
- **Trusting `typeof x === 'number'` as validation.** `NaN` and `Infinity` pass.
- **Using `in` on a value that might not be an object.** `'a' in 'text'` throws a `TypeError` at runtime; narrow to an object first.
- **Casting instead of narrowing.** `(shape as Rect).width` compiles for a circle too and gives `undefined` at runtime.

## Cross-language connection

Go has no union types. The closest construct is a **type switch** on an interface value (`switch v := x.(type)`, from Go lesson 17 onwards), where each `case` gives `v` the concrete type. Rust uses **enums** and `match` (Rust lesson 12): an enum value carries a tag at runtime and the compiler requires every variant to be handled, so there is no equivalent of `typeof null` or a forgotten truthiness case. TypeScript's narrowing is different from both: the union exists only at compile time, and the narrowing is only as correct as the JavaScript check you wrote.

## Trace before running

### Does this compile, and what does it return for `null`?

```ts
function count(items: string[] | null): number {
  if (typeof items === 'object') return items.length;
  return 0;
}
```

**Answer.** It does not compile: inside the `if`, `items` is still `string[] | null`, so `items.length` is error TS18047, *'items' is possibly 'null'*. TypeScript knows that `typeof null` is `'object'`. If it compiled (for example with a `!`), `count(null)` would throw a `TypeError`.

### What does this return for `0`, `''` and `undefined`?

```ts
function label(value: number | string | undefined): string {
  if (!value) return 'missing';
  return typeof value === 'number' ? `#${value}` : value;
}
```

**Answer.** `'missing'` for all three. The truthiness check removes `undefined` from the type — which is why the rest compiles — but at runtime it also catches `0` and `''`. Use `value === undefined` if `0` and `''` are real values.

## Explain-back

- Explain why `typeof x === 'object'` does not narrow `string[] | null` to `string[]`, and what to use instead.
- Explain the difference between `if (!value)` and `if (value === undefined)` on `number | undefined`, with an example input where they differ.
- Explain what TypeScript trusts when it narrows, and why `typeof value === 'number'` is not enough to validate input.

## Review

- immediate: Write `area(shape: Circle | Rect)` with `in`, and `kindOf` for a value that may be `null` or an array.
- 1d: List the eight results of `typeof` and the two that surprise people.
- 7d: Rewrite a function from your own code that uses `if (!value)` on a number or string, and decide whether `0` or `''` should take that branch.
- 30d: Explain to a Go developer how TypeScript narrowing differs from a type switch.
