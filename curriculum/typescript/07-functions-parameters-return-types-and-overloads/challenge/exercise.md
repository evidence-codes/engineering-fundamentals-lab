---
title: Callbacks, overloads and functions that never return
kind: challenge
---

Implement:

- **`retry(task, attempts, onFailure?)`** — calls `task()` until it returns without throwing, and returns that value. Each failed attempt calls `onFailure(error, attempt)` (attempts are numbered from 1), if it was given. If every attempt fails, throw the **last error** itself. `attempts` must be an integer of at least 1, otherwise throw a `RangeError` without calling `task`. `onFailure` is a typed callback: `(error: unknown, attempt: number) => void`.
- **`readSetting`** with three overloads:
  - `readSetting(env, key)` returns `string | undefined`;
  - `readSetting(env, key, fallback: string)` returns `string` — the value, or the fallback when it is missing;
  - `readSetting(env, key, fallback: number)` returns `number` — the value parsed as a number, or the fallback when it is missing; a value that is not a finite number (`"abc"`, `""`) throws a `TypeError` mentioning the key.

  Calling it with any other kind of fallback must be a **compile error**, and so must assigning the one-argument form's result to a `string`. The hidden tests check these with `@ts-expect-error`.
- **`fail(message)`** — always throws an `Error` with the message; its return type must be `never`.
- **`parsePort(text)`** — a whole number from 1 to 65535 written with digits only (`"8080"`); anything else calls `fail` with a message containing the text.

## Hints

- Concept: a function type describes a callback's contract; overloads let the return type depend on the arguments; `never` tells the compiler a call does not return.
- Approach: declare `OnFailure` first and write `retry` as a loop that remembers the last error. Write the three `readSetting` overload signatures, then one implementation signature that accepts all of them, and branch on `typeof fallback`.
- Mechanism: `export function readSetting(env: Env, key: string, fallback?: string | number): string | number | undefined { ... }` after the three bodiless signatures; `Number(raw)` and `Number.isFinite`, with `raw.trim() === ''` treated as invalid; `/^\d+$/.test(text)` for the port.
- Mechanism: in `retry`, `let lastError: unknown;` then `for (let attempt = 1; attempt <= attempts; attempt += 1) { try { return task(); } catch (error) { lastError = error; onFailure?.(error, attempt); } } throw lastError;`.

## On success

You wrote function contracts that are precise where it matters: callers get the right result type for each way they call `readSetting`, and the compiler knows `fail` does not come back.

## Solution notes

`retry` keeps the last error in an `unknown` variable and re-throws that exact object, so callers can still check `instanceof` on it; wrapping it in a new `Error` would lose that. `onFailure?.(error, attempt)` calls the callback only when it was supplied. Validating `attempts` before the loop matters: with `attempts = 0` the loop would never run and `throw lastError` would throw `undefined`.

`readSetting`'s overloads exist because the return type changes with the fallback: without a fallback, callers must handle `undefined`; with one, they receive a definite `string` or `number`. The implementation signature is wider and invisible to callers, so the body has to keep each promise by hand — the hidden tests check each case. `Number('')` is `0`, which is why blank strings are rejected explicitly.

`fail` returns `never`. That makes `parsePort` read naturally — after `if (...) fail(...)`, TypeScript knows `port` is valid. **Alternative:** `throw new RangeError(...)` inline is equally correct; a `fail` helper is worth it when many functions share the same failure shape.
