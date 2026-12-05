---
id: ts-03
title: Primitive types, inference, and annotations
minutes: 55
prerequisites: [ts-02]
status: draft
---

## Objectives

- Name TypeScript's primitive types and state the runtime facts behind them (one floating-point `number`, `bigint` for large integers, `null` and `undefined` as distinct values).
- Predict the type TypeScript infers for a declaration, including literal types and widening for `let` versus `const`.
- Decide where an explicit annotation adds a contract (function boundaries, empty collections, wider-than-initial values) and where it only repeats inference.
- Use `as const` and literal unions to keep values narrow when a contract depends on them.

## Recall before reading

- From lesson 1: which parts of a function signature are a contract for callers? Which parts are implementation detail?
- In JavaScript, what does `0.1 + 0.2 === 0.3` evaluate to, and why?
- Without checking: what type do you think TypeScript gives `let mode = 'fast'`? And `const mode = 'fast'`?

## Why this matters

Most TypeScript code contains few annotations, and that is intended: the compiler infers types from values. But inference follows precise rules, and those rules decide whether a mistake is caught. A configuration object whose `mode` was inferred as `string` accepts `'fats'` without complaint; the same object with a literal type rejects it at compile time. Engineers who know the rules annotate where a contract is being defined and let inference do the rest, so the annotations they do write carry meaning. Engineers who do not either annotate everything (noise that hides the important types) or nothing (contracts that silently widen).

## Explanation

### The primitives and their runtime reality

| Type | Values | Runtime facts worth knowing |
|---|---|---|
| `string` | text | immutable UTF-16 sequences |
| `number` | all numbers | one IEEE-754 double; integers are exact only up to `Number.MAX_SAFE_INTEGER` (2^53 − 1) |
| `bigint` | `10n`, `2n ** 64n` | arbitrary-precision integers; cannot be mixed with `number` in arithmetic |
| `boolean` | `true`, `false` | |
| `null`, `undefined` | themselves | distinct types under `strictNullChecks` (lesson 4) |
| `symbol` | `Symbol('id')` | unique keys |

There is no `int` type. `Number.isInteger(2.5)` is how you check, and `NaN` is a `number` — `Number('abc')` type-checks perfectly and produces `NaN` at runtime. Types describe *which kind* of value, not *which values* are valid.

### Inference from initialisers

```ts
let retries = 3;          // number
const limit = 3;          // 3   (a literal type)
let mode = 'fast';        // string
const fixed = 'fast';     // 'fast'
const config = { mode: 'fast', retries: 3 };   // { mode: string; retries: number }
```

A `const` binding cannot be reassigned, so TypeScript keeps the **literal type**. A `let` binding can, so it **widens** to the general type. Object properties are mutable even inside a `const` object, so they widen too — this is the case that surprises people.

### Keeping values narrow

```ts
type Mode = 'fast' | 'safe';

const a: { mode: Mode } = { mode: 'fast' };       // annotate the contract
const b = { mode: 'fast' } as const;              // { readonly mode: 'fast' }
const c = { mode: 'fast' } satisfies { mode: Mode };  // checked, and keeps 'fast'
```

`as const` makes every property `readonly` and literal. `satisfies` (TypeScript 4.9+) checks a value against a type without changing the inferred type. Plain annotation replaces the inferred type with the declared one.

### Contextual typing

Inference also flows *into* expressions from where they are used:

```ts
const lengths = ['a', 'bb'].map((s) => s.length);   // s: string, lengths: number[]
```

The callback parameter needs no annotation because `map` already says what it receives.

### Where annotations earn their place

1. **Function parameters** — always; there is nothing to infer from.
2. **Exported function return types** — optional, but they state the contract and turn an accidental change into an error at the definition, not at a distant call site.
3. **Empty collections** — `const ids: string[] = []` instead of relying on evolving `any[]`.
4. **Values that will later hold more than their initial value** — `let status: Status = 'idle'`.
5. **Not** on locals whose type is obvious from the initialiser: `const count: number = items.length` only adds noise.

### `any` versus `unknown`

`any` turns checking off for a value and everything it touches. `unknown` accepts any value but forces you to narrow before using it. When a value's type really is unknown (parsed JSON, a `catch` variable), use `unknown`.

## Worked example

**Task.** A logger accepts a level. Calls with a misspelled level must not compile, and the default configuration must stay type-safe.

```ts
export const LEVELS = ['debug', 'info', 'warn', 'error'] as const;
export type Level = (typeof LEVELS)[number];          // 'debug' | 'info' | 'warn' | 'error'

export interface LoggerConfig { level: Level; json: boolean }

export const DEFAULT_CONFIG: LoggerConfig = { level: 'info', json: false };

export function shouldLog(config: LoggerConfig, level: Level): boolean {
  return LEVELS.indexOf(level) >= LEVELS.indexOf(config.level);
}
```

**Reasoning.**

- `as const` keeps the array as a readonly tuple of literals, so `Level` can be *derived* from the data instead of repeated by hand. Adding `'fatal'` to the array updates the type automatically.
- Without the `LoggerConfig` annotation, `DEFAULT_CONFIG.level` would be inferred as `string`, and passing `DEFAULT_CONFIG` to `shouldLog` would fail to compile. The annotation is where the contract lives.
- Parameters are annotated because they must be; the return type is written because `shouldLog` is exported.
- No local variables are annotated: their types are obvious.

## Guided practice

1. Before opening the challenge, predict the inferred type of each `export const` in the starter. Hover in the editor to check — Monaco shows the same types the compiler uses.
2. Narrow the `RetryMode` type first and run the tests. Read which compile-time contract tests now pass.
3. Fix `DEFAULT_POLICY` in two different ways (annotation, then `as const` or `satisfies`) and decide which communicates the contract best.

## Common mistakes

- **Expecting object properties to keep literal types.** `const config = { mode: 'fast' }` gives `mode: string`, because properties are mutable.
- **Annotating every local.** It hides the few annotations that matter and can *widen* a value: `const level: string = 'info'` throws away the literal.
- **Treating `number` as an integer type.** Check `Number.isInteger` when a contract requires integers; `NaN` and `Infinity` are numbers too.
- **Using `any` to silence an error.** The error usually points at a real mismatch; `unknown` plus narrowing keeps the check.
- **`let` for values that never change.** It widens types and invites accidental reassignment.

## Cross-language connection

Go also infers types from initialisers (`x := 3` gives `int`), but it has no literal types: a constant like `const mode = "fast"` is an *untyped constant* that takes a type when used. Rust infers types inside functions too, and its integer literals take a concrete width (`i32` by default) — Rust has many integer types, TypeScript has one `number`. In all three, function signatures are where types are written explicitly; that convention is the same across the tracks.

## Trace before running

### What is the inferred type of each binding, and which line fails to compile?

```ts
type Mode = 'fast' | 'safe';
const a = 'fast';
let b = 'fast';
const c = { mode: 'fast' };
function run(mode: Mode) {}
run(a);
run(b);
run(c.mode);
```

**Answer.** `a: 'fast'`, `b: string`, `c: { mode: string }`. `run(a)` compiles. `run(b)` and `run(c.mode)` both fail with *Argument of type 'string' is not assignable to parameter of type 'Mode'*: `let` and object properties widen literal types. `as const` on `c`, or annotating `c` as `{ mode: Mode }`, fixes the second; `const b` or `let b: Mode` fixes the first.

### What does this print, and does it compile?

```ts
const port = Number('80a');
const big = 2 ** 53 + 1;
console.log(Number.isInteger(port), big === 2 ** 53);
```

**Answer.** It compiles — `Number('80a')` has type `number` — and prints `false true`. The parse produces `NaN`, which is not an integer. `2 ** 53 + 1` cannot be represented as a double, so it rounds to `2 ** 53`. Types tell you the kind of value; they do not validate ranges or parse results.

## Explain-back

- Explain why `const config = { mode: 'fast' }` gives `mode` the type `string`, and three ways to keep it narrow, with the trade-off of each.
- Where should a TypeScript codebase write explicit annotations, and where should it rely on inference? Justify each rule.
- Explain the difference between `any` and `unknown` to someone who uses `any` to silence errors.

## Review

- immediate: Predict the inferred types of five declarations mixing `let`, `const`, object literals and `as const`, then check them in the IDE.
- 1d: From memory, write a literal union derived from an `as const` array and a function that only accepts its members.
- 7d: Explain to a Go developer how TypeScript literal types differ from Go's untyped constants.
- 30d: Review a file of your own code and remove annotations that repeat inference, keeping the ones that define contracts.
