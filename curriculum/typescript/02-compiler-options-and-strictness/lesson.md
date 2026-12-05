---
id: ts-02
title: Compiler options and strictness
minutes: 50
prerequisites: [ts-01]
status: draft
---

## Objectives

- Explain what `strict` enables and predict the diagnostics each strict flag produces.
- Handle `catch` variables safely now that they are typed `unknown`.
- Deal with possibly-`undefined` results from array lookups instead of asserting them away.
- Read a `tsc` diagnostic (`file(line,col): error TSxxxx`) and connect it to the flag that produced it.

## Recall before reading

- Name every compiler option you have set in a real `tsconfig.json`. For each, what would break if you removed it?
- What type does a `catch (err)` variable have in a project you have worked on? Have you ever read `err.message` on something that was not an `Error`?
- What does `Array.prototype.find` return when nothing matches, and how did your last project handle that case?

## Why this matters

The same TypeScript source can be strongly checked or barely checked depending on `tsconfig.json`. A project without `strict` lets `any` leak in through untyped parameters, treats `null` as a member of every type, and lets you read `.message` from anything you catch. Most "TypeScript didn't catch this" incidents are really "the configuration told TypeScript not to look". Every exercise in this course compiles with `strict: true`, the configuration you should expect in professional codebases.

## Explanation

### `tsconfig.json`

`tsc` reads `tsconfig.json` to decide which files to check (`include`, `files`), what JavaScript to emit (`target`, `module`, `outDir`) and how strict to be. A minimal modern configuration:

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

`noEmit` is common when another tool (a bundler, `tsx`, Next.js) produces the JavaScript and `tsc` is used purely as a checker, e.g. `tsc --noEmit` in CI.

### What `strict` turns on

`strict: true` is a family switch. The flags that matter most:

| Flag | Effect |
|---|---|
| `noImplicitAny` | a parameter or variable whose type cannot be inferred is an error instead of silently `any` |
| `strictNullChecks` | `null` and `undefined` are separate types; `string` no longer includes them |
| `strictFunctionTypes` | function parameters are checked contravariantly (lesson 22) |
| `strictPropertyInitialization` | class fields must be assigned in the constructor or declared optional |
| `useUnknownInCatchVariables` | `catch (err)` gives `err` the type `unknown`, not `any` |
| `alwaysStrict` | emits `"use strict"` |

Flags not in `strict` but worth knowing: `noUncheckedIndexedAccess` (indexing an array gives `T | undefined`), `exactOptionalPropertyTypes`, `noImplicitReturns`.

### `catch` gives you `unknown`

JavaScript can `throw` anything — a string, a number, an object without `message`. With `useUnknownInCatchVariables`, the compiler makes you prove what you caught:

```ts
try {
  risky();
} catch (err) {
  // err: unknown
  const message = err instanceof Error ? err.message : String(err);
  log(message);
}
```

### Array lookups can fail

`array.find(...)` returns `T | undefined`. Under `strictNullChecks` you must handle the `undefined` case before using the result. The tempting fix — the non-null assertion `!` — tells the compiler "trust me", which is exactly the lie from lesson 1. Prefer a check, a default with `??`, or optional chaining `?.`.

```ts
const admin = users.find(u => u.role === 'admin');
admin.name;            // TS18048: 'admin' is possibly 'undefined'
admin?.name ?? 'none'; // string, safe
```

## Worked example

**Task.** A logging helper receives whatever a `catch` block caught and must return a readable message.

```ts
export function describeError(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === 'string') return err;
  if (typeof err === 'object' && err !== null && 'message' in err && typeof err.message === 'string') {
    return err.message;
  }
  return `Unknown error: ${String(err)}`;
}
```

**Reasoning.** Each branch narrows `unknown` with a runtime check the compiler understands. `instanceof Error` handles real errors. Thrown strings are common in older code. Some libraries throw plain objects with a `message` field; `'message' in err` narrows to an object with that property, and the `typeof` check confirms it is a string. The last branch never assumes — `String(err)` works for `null`, numbers and symbols-free values alike. Notice that there is no `as` anywhere: every conclusion was earned by a check.

## Guided practice

1. In the challenge exercise, implement `describeError` first and run the tests — it is independent of the other functions.
2. Implement `firstLongWord`. Hover over the result of `find` in the editor and observe the `| undefined` in its type. Return that value directly — the return type already allows `undefined`.
3. Implement `averageOf` and decide what an empty array should produce. The specification says `undefined` rather than `NaN`; write that case first.

## Common mistakes

- **Turning off `strict` to make errors disappear.** The errors describe real bugs; the flag merely hides them.
- **Writing `catch (err: any)`.** It reintroduces exactly the unsafety the flag removed.
- **Silencing `possibly undefined` with `!`.** If the value really can be absent, the program will crash at runtime.
- **Confusing `noEmit` with "nothing happens".** `tsc --noEmit` still type-checks the whole program and exits non-zero on errors — that is its purpose in CI.

## Cross-language connection

Go and Rust have no equivalent of a "strictness" switch: the Go compiler always rejects unused variables and implicit conversions, and Rust always separates `Option<T>` from `T`. TypeScript's flags exist because it had to type-check existing JavaScript gradually. The lesson for new projects is that `strict: true` is the baseline, not an advanced setting.

## Trace before running

### Under `strict: true`, which lines produce errors and which flag causes each?

```ts
function greet(name) {
  return 'Hello ' + name.toUpperCase();
}
const items = ['a', 'b'];
const found = items.find(x => x === 'c');
console.log(found.length);
try { JSON.parse('{'); } catch (e) { console.log(e.message); }
```

**Answer.** Line 1: `TS7006 Parameter 'name' implicitly has an 'any' type` (`noImplicitAny`). Line 6: `TS18048 'found' is possibly 'undefined'` (`strictNullChecks`). Line 7: `TS18046 'e' is of type 'unknown'` (`useUnknownInCatchVariables`). Without `strict`, all three compile — and lines 6 and 7 would throw at runtime because `found` is `undefined`… while line 7 would actually work for `JSON.parse` but fail for any non-`Error` throw.

### What is the type of `value` and what is printed?

```ts
const scores: number[] = [];
const value = scores[0];
console.log(value === undefined ? 'empty' : value.toFixed(1));
```

**Answer.** With `strict` alone the type of `value` is `number` — indexing does not add `undefined` unless `noUncheckedIndexedAccess` is enabled. At runtime it is `undefined`, so the program prints `empty`. The check was necessary even though the compiler did not demand it; this gap is why many teams enable `noUncheckedIndexedAccess`.

## Explain-back

- Explain what `strict: true` enables and why turning it off to fix errors usually hides bugs instead of fixing them.
- Why does TypeScript type `catch` variables as `unknown`? Describe a realistic situation where a caught value is not an `Error`.
- Compare `!`, `?.`, `??` and an explicit `if` check for handling a possibly-undefined value. When is each appropriate?

## Review

- immediate: From memory, write a `tsconfig.json` with strict checking that only type-checks (emits nothing), and name four flags `strict` enables.
- 1d: Write `describeError(err: unknown): string` without notes and explain each narrowing step.
- 7d: Explain the difference between `strict` and `noUncheckedIndexedAccess` using `const first = list[0]` as the example.
