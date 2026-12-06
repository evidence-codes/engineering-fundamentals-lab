---
id: ts-11
title: User-defined type guards and assertion functions
minutes: 60
prerequisites: [ts-10]
status: draft
---

## Objectives

- Write type guards (`value is T`) and assertion functions (`asserts value is T`), and explain what each tells the compiler.
- Validate `unknown` data property by property, so that a guard establishes everything its type claims.
- Recognise a lying guard — one that checks less than it promises, or that is narrower than its type and so lies in the `false` branch.
- Use guards with array methods such as `filter`, and keep a guard and an assertion consistent by building both on one check.

## Recall before reading

- From lesson 10: which checks narrow `unknown`, and why does `typeof x === 'object'` not exclude `null`?
- From lesson 10: what does TypeScript infer for `(v: string | number) => typeof v === 'string'` since version 5.5?
- From lesson 4: what does a non-null assertion `x!` tell the compiler, and what does it check at runtime?

## Why this matters

Lesson 10 narrowed values inline, inside the function that used them. Real code repeats the same checks — "is this an Order?" — in handlers, queue consumers and tests, and inline narrowing does not cross a function call unless the function says what it proved. Type guards and assertion functions are how a function says it. They are also the exact point where unchecked data becomes trusted data: everything after `isOrder(x)` relies on `x.tags` being an array. The compiler checks the *use* of a guard and never its *body*, so a guard is a small piece of code with a large blast radius. Lesson 29 builds on this with schema-based runtime validation.

## Explanation

### Type guards

```ts
type User = { id: string; name: string };

function isUser(value: unknown): value is User {
  return (
    typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'name' in value && typeof value.name === 'string'
  );
}

function greet(input: unknown): string {
  if (isUser(input)) return `Hello, ${input.name}`;   // input: User
  return 'Hello, stranger';                            // input: unknown
}
```

The return type `value is User` is a **type predicate**. It must name one of the function's parameters. At runtime the function returns an ordinary `boolean`; at compile time a `true` result narrows the argument to `User` in the caller.

Since TypeScript 4.9, `'id' in value` narrows `object` to `object & Record<'id', unknown>`, so `typeof value.id` can be checked directly.

### Both branches are claims

A predicate says two things: `true` means "this is a `User`", and `false` means "this is **not** a `User`". When the argument's type is a union, the `false` branch removes the guarded type:

```ts
function isPositive(n: number | string): n is number {
  return typeof n === 'number' && n > 0;   // narrower than its type!
}

function show(n: number | string): string {
  if (isPositive(n)) return n.toFixed(1);
  return n.trim();   // compiler: n is string. Runtime, for -3: TypeError
}
```

A guard must be exactly as wide as its type. Check positivity separately, after narrowing with an honest guard.

### Assertion functions

```ts
function assertUser(value: unknown): asserts value is User {
  if (!isUser(value)) throw new TypeError('expected a user');
}

const body: unknown = JSON.parse(text);
assertUser(body);
body.name;   // body: User from here on
```

`asserts value is T` means "if this function returns, `value` is a `T`"; otherwise it must throw. `asserts value` (no type) means the value is truthy, like Node's `assert(value)`. Assertion functions return `void`.

One restriction: the compiler only applies an assertion when it can see the function's type without inference. An arrow function stored in an un-annotated `const` cannot be used as an assertion — the call is TS2775, *Assertions require every name in the call target to be declared with an explicit type annotation*. Use a `function` declaration or annotate the `const`.

### Guards with array methods

`filter` has an overload for type guards:

```ts
const raw: unknown[] = JSON.parse(text);
const users = raw.filter(isUser);         // User[]
const present = maybe.filter(x => x !== undefined);       // Array<string | undefined> → string[] (TS 5.5+)
```

Since TypeScript 5.5, simple inline checks on the element itself are inferred as predicates (lesson 10). Checks on a property are not: `people.filter(p => p.name !== undefined)` still has the element type `{ name?: string }`. For those, and for anything more than one check, write the predicate yourself.

### One source of truth

A guard and an assertion for the same type should not be written twice. Have one function return the first problem and build both on it:

```ts
function userProblem(value: unknown): string | undefined { /* … */ }
function isUser(value: unknown): value is User { return userProblem(value) === undefined; }
function assertUser(value: unknown): asserts value is User {
  const problem = userProblem(value);
  if (problem) throw new TypeError(problem);
}
```

### What the compiler does not check

Nothing inside a guard is verified against its predicate. `function isUser(v: unknown): v is User { return true; }` compiles. A guard is as much a trust boundary as a cast (`as User`), just a reusable and testable one. Test guards with values that are almost right: a missing field, the wrong type, `null`, an array.

## Worked example

**Task.** A message queue delivers `unknown` payloads. Accept `{ type: 'email'; to: string }` and `{ type: 'sms'; phone: string }` and reject everything else with a reason.

```ts
type Job = { type: 'email'; to: string } | { type: 'sms'; phone: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function jobProblem(value: unknown): string | undefined {
  if (!isRecord(value)) return 'expected an object';
  if (value.type === 'email') return typeof value.to === 'string' ? undefined : 'email job needs "to"';
  if (value.type === 'sms') return typeof value.phone === 'string' ? undefined : 'sms job needs "phone"';
  return 'unknown job type';
}

function assertJob(value: unknown): asserts value is Job {
  const problem = jobProblem(value);
  if (problem) throw new TypeError(`Rejected job: ${problem}`);
}
```

**Reasoning.**

- `isRecord` turns `unknown` into something whose properties can be read; the result is `unknown` per property, so every field still has to be checked.
- Each union member is checked completely before the function reports success.
- `assertJob` throws with the reason, which the queue consumer can log before acknowledging the bad message; downstream code sees a `Job`.

## Guided practice

1. In the challenge, write `orderProblem` first and test it mentally against `{ id: '   ' }`, `{ amountCents: 12.5 }` and `{ note: null }`.
2. Build `isOrder` and `assertOrder` on it. What does the compiler know after `if (isOrder(x))` if you leave the return type as `boolean`?
3. Write `hasNote` with the predicate `order is Order & { note: string }`, and explain what the intersection adds.

## Common mistakes

- **Checking only some properties.** The guard claims the whole type; callers trust all of it.
- **A guard narrower than its type.** `false` then wrongly removes the type in the other branch.
- **Naming the wrong parameter in the predicate** (TS1225).
- **An un-annotated arrow function as an assertion** (TS2775).
- **Writing the guard and the assertion separately.** They drift apart when the type changes.
- **Never testing the guard with almost-valid input.** That is where the gaps are.

## Cross-language connection

Go's equivalent is a function returning `(T, bool)` or `(T, error)`, such as `ParseUser(data) (User, error)`: the check produces a value of the new type rather than re-labelling the old one. Rust does the same with `TryFrom` and `Result<User, Error>` (Rust lesson 14), and with serde (Rust lesson 36), which builds a typed value while parsing. In both languages, the only way to obtain the trusted type is through the code that constructs it. A TypeScript guard is weaker: it re-labels an existing value, and the compiler takes its word for it.

## Trace before running

### Does this compile, and what does it return for `''`?

```ts
function isNonEmpty(s: string | undefined): s is string {
  return s !== undefined && s.length > 0;
}

function label(s: string | undefined): string {
  if (isNonEmpty(s)) return s;
  return s === undefined ? 'missing' : `empty (${s.length})`;
}
```

**Answer.** It does not compile. In the `false` branch, the compiler has removed `string`, so `s` is `undefined`; after the `s === undefined` check, nothing is left, and `s.length` is TS2339, *Property 'length' does not exist on type 'never'*. The guard is narrower than `string`, so `''` would take the "not a string" branch at runtime. The honest predicate is `s is string` with the body `s !== undefined`, plus a separate length check.

### What is the type of `ids`?

```ts
const values: Array<string | number> = ['a', 1, 'b'];
const ids = values.filter((v): v is string => typeof v === 'string');
```

**Answer.** `string[]`. `filter` has an overload that takes a type guard and returns an array of the guarded type. At runtime, `ids` is `['a', 'b']`.

## Explain-back

- Explain what `value is T` and `asserts value is T` each promise, and what the compiler does with that promise.
- Explain why a guard must be correct in its `false` branch as well, using `isPositive` as the example.
- Explain why building `isOrder` and `assertOrder` on one function makes the code safer.

## Review

- immediate: Write `isUser` and `assertUser` on one shared check, and use `filter(isUser)`.
- 1d: For a guard of your choice, list what `true` proves and what `false` proves.
- 7d: Explain to a Go developer the difference between a TypeScript guard and a `ParseUser(...) (User, error)` function.
- 30d: Find a guard in your code, write three almost-valid inputs for it, and check that it rejects them.
