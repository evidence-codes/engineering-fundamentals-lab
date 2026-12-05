---
id: ts-07
title: Functions, parameters, return types, and overloads
minutes: 60
prerequisites: [ts-06]
status: draft
---

## Objectives

- Write function type expressions (`(error: unknown, attempt: number) => void`) for callbacks, and pass functions as values.
- Explain why a callback with fewer parameters is accepted, and predict what goes wrong when a function receives more arguments than it expects (`map(parseInt)`).
- Distinguish `void` (the caller ignores the result), `undefined` (the result is the value `undefined`) and `never` (the function does not return).
- Write overloads when the return type depends on the arguments, and use a union parameter instead when it does not.
- Read TS2769 (*No overload matches this call*) and TS1345 (*An expression of type 'void' cannot be tested for truthiness*).

## Recall before reading

- From lesson 1: what do optional (`x?`), default (`x = 1`) and rest (`...xs`) parameters each change about a call?
- From lesson 3: when does TypeScript infer a function's return type, and when is annotating it worth it?
- From lesson 4: what is the difference between `undefined` and a missing property?

## Why this matters

Functions are passed around constantly — to `map`, `filter`, event handlers, retry helpers, middleware. Each time, two signatures meet: the one the caller promises to use and the one the function was written for. TypeScript checks that they are compatible, but its rules are designed for how JavaScript is really written, so some mismatches are allowed on purpose and can still surprise you at runtime. Overloads have the opposite problem: they let a signature say more than a union can, but they are easy to over-use and they hide the implementation signature from callers. Knowing these rules lets you write function contracts that are precise without being brittle.

## Explanation

### Function types

```ts
type OnFailure = (error: unknown, attempt: number) => void;

function retry(task: () => number, attempts: number, onFailure?: OnFailure): number { /* ... */ }

retry(readSensor, 3, (error, attempt) => console.warn(`attempt ${attempt} failed`, error));
```

A function type expression lists parameter names (for documentation only) and types, then the return type after `=>`. The arrow function passed in gets its parameter types from context, so `error` and `attempt` need no annotations.

### Fewer parameters is fine; extra arguments are not checked

A callback may declare **fewer** parameters than its type offers: `(error) => …` is a valid `OnFailure`. JavaScript ignores extra arguments, so TypeScript allows it — otherwise `items.forEach((item) => …)` would be an error because `forEach` also passes an index and the array.

The flip side: a function that *accepts* more optional parameters receives whatever the caller passes.

```ts
['10', '10', '10'].map(parseInt);   // [10, NaN, 2]
```

`map` calls its callback with `(value, index, array)`. `parseInt` has the signature `(string: string, radix?: number)`, so it receives the index as the radix: base 0 (treated as 10), base 1 (invalid → `NaN`) and base 2. The types line up, so this compiles. Wrap the call to pass exactly what you mean: `map((text) => Number.parseInt(text, 10))`.

### `void`, `undefined` and `never`

- `void` as a return type means *the caller should not use the result*. A callback type returning `void` accepts functions that return something: `numbers.forEach((n) => results.push(n))` is fine even though `push` returns a number.
- A function *declared* with `: void` must not return a value. A function with no `return` is inferred as `void`, and using its result in a condition is TS1345: *An expression of type 'void' cannot be tested for truthiness*. This often reveals an arrow function written with braces but without `return`.
- `undefined` is a value. Use `: undefined` (or `T | undefined`) when callers may legitimately inspect the result.
- `never` means *this function does not return normally* — it always throws or loops forever. TypeScript then knows the code after the call is unreachable:

```ts
function fail(message: string): never {
  throw new Error(message);
}

function parsePort(text: string): number {
  const port = Number(text);
  if (!Number.isInteger(port)) fail(`not an integer: ${text}`);
  return port;   // TypeScript knows we only get here if fail was not called
}
```

### Overloads: when the result depends on the arguments

```ts
export function readSetting(env: Env, key: string): string | undefined;
export function readSetting(env: Env, key: string, fallback: string): string;
export function readSetting(env: Env, key: string, fallback: number): number;
export function readSetting(env: Env, key: string, fallback?: string | number): string | number | undefined {
  // one implementation handles every case
}
```

- The **overload signatures** (the bodiless declarations) are what callers see, checked top to bottom; the first match wins.
- The **implementation signature** is not callable from outside. It must be compatible with every overload, and the body must handle every case — the compiler does not check that the body returns `number` when `fallback` is a number. That part of the contract is yours.

Overloads earn their keep only when the **return type** (or the relationship between parameters) changes with the arguments. If every overload returns the same type, use a union parameter instead:

```ts
function pad(value: string | number, width: number): string { /* ... */ }
```

With overloads for `string` and for `number` separately, a caller holding a `string | number` gets TS2769, *No overload matches this call*: no single overload accepts the union, and the implementation signature that would is hidden.

## Worked example

**Task.** A `lookup` that returns a user by id, or a list of users by a list of ids.

```ts
interface User { id: number; name: string }

export function lookup(users: User[], id: number): User | undefined;
export function lookup(users: User[], ids: number[]): User[];
export function lookup(users: User[], idOrIds: number | number[]): User | undefined | User[] {
  if (Array.isArray(idOrIds)) {
    return users.filter((user) => idOrIds.includes(user.id));
  }
  return users.find((user) => user.id === idOrIds);
}

const one = lookup(all, 3);          // User | undefined
const many = lookup(all, [1, 2]);    // User[]
```

**Reasoning.**

- The return type depends on the argument's shape, which a single union signature could not express: `(users, idOrIds: number | number[]) => User | undefined | User[]` would force every caller to narrow the result.
- The implementation narrows with `Array.isArray`, and each branch returns what the matching overload promises.
- A caller with a value of type `number | number[]` cannot call `lookup` at all. If that use is real, add a third overload for the union — or reconsider whether two functions (`findUser`, `findUsers`) would be clearer.

## Guided practice

1. In the challenge, write `retry` with a typed optional callback. Pass `(error) => …` in a quick experiment: why is a one-parameter callback accepted?
2. Write `readSetting`'s three overloads before the body. Then check the hidden-test contracts: which call should *fail* to type-check, and which overload makes it fail?
3. Give `fail` the return type `void` instead of `never` and look at `parsePort`. What does TypeScript now believe about the code after `fail(...)`?

## Common mistakes

- **Passing a function reference where the caller supplies extra arguments.** `map(Number.parseFloat)` happens to be safe because `parseFloat` takes one parameter; `map(parseInt)` is not. Wrap the call in an arrow function when in doubt.
- **Overloads that all return the same type.** Use a union parameter; callers with a union value can then call it.
- **Trusting the implementation signature.** The body is not checked against each overload; test each case.
- **Arrow functions with braces and no `return`.** The result is `void`.
- **`void` where a value is expected, or `undefined` where nothing is.** Pick the type that says what callers may do with the result.

## Cross-language connection

Go has no overloading at all: functions with different parameter types need different names (`strconv.Itoa`, `strconv.FormatFloat`), and a function always returns the same types. Rust has no overloading either; it uses generics and traits where TypeScript would overload, and its `!` ("never") type plays the same role as `never` — `panic!` returns `!`. Go has no equivalent of `never`: a direct `panic(...)` call ends a function as far as the compiler is concerned, but a call to your own helper that always panics does not, so Go still requires a `return` after it.

## Trace before running

### What does this log?

```ts
const values = ['1', '2', '3'].map(Number);
const parsed = ['1', '2', '3'].map(parseInt);
console.log(values, parsed);
```

**Answer.** `[ 1, 2, 3 ] [ 1, NaN, NaN ]`. `Number` takes one argument and ignores the index. `parseInt` receives the index as its radix: `parseInt('1', 0)` is 1 (radix 0 means "decide", which is 10 here), `parseInt('2', 1)` is `NaN` (radix 1 is invalid), and `parseInt('3', 2)` is `NaN` (3 is not a binary digit).

### Which call does not compile, and with which error?

```ts
function describe(value: string): string;
function describe(value: number): string;
function describe(value: string | number): string {
  return typeof value === 'string' ? `text ${value}` : `number ${value}`;
}

describe('a');
describe(1);
const input: string | number = Math.random() > 0.5 ? 'a' : 1;
describe(input);
```

**Answer.** Only `describe(input)`, with TS2769 *No overload matches this call*. Neither overload accepts `string | number`, and the implementation signature that would is not visible to callers. Because every overload returns `string`, one signature `describe(value: string | number): string` is the better design.

## Explain-back

- Explain why TypeScript allows a callback with fewer parameters than its type, and the runtime surprise this design permits.
- Explain the difference between a `void` return type, an `undefined` return type and a `never` return type, with one use for each.
- Explain when overloads are justified, and why the implementation signature is hidden from callers.

## Review

- immediate: Write a function type for an event handler and pass a one-parameter arrow function to it.
- 1d: Predict the output of `map(parseInt)` on three new inputs.
- 7d: Replace one overloaded function in code you have read with a union parameter, or explain why its overloads are justified.
- 30d: Find a helper in your own code that always throws, and give it a `never` return type.
