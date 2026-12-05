---
title: Strict-mode utilities
kind: challenge
---

Implement three small utilities. The file is compiled with `strict: true`, so implicit `any`, unchecked `undefined` and untyped `catch` values are compile errors.

1. `describeError(err: unknown): string`
   - an `Error` → its `message`;
   - a string → the string itself;
   - an object with a string `message` property → that message;
   - anything else → `Unknown error: ` followed by `String(err)` (e.g. `Unknown error: 42`).
2. `firstLongWord(words: readonly string[], minLength: number): string | undefined` — the first word whose length is **at least** `minLength`, or `undefined`.
3. `averageOf(values: readonly number[]): number | undefined` — the arithmetic mean, or `undefined` for an empty array.

Do not use `any`, `as`, or the non-null assertion `!`.

## Hints

- Concept: under `strict`, a value you have not checked is either `unknown` or possibly `undefined`. Every function here is about proving what you have before using it.
- Each `describeError` case corresponds to one runtime check: `instanceof`, `typeof`, and the `in` operator.
- `Array.prototype.find` already returns `T | undefined`, which matches the required return type exactly.
- Handle the empty array before dividing — otherwise you divide by zero and get `NaN`. `reduce` with an initial value of `0` sums safely.
- For the object case, `'message' in err` only works once you know `err` is a non-null object.

## On success

Your code compiles under every strict flag without escape hatches, and each possibly-missing value is handled deliberately.

## Solution notes

`describeError` narrows `unknown` with one runtime check per case, ordered from most to least specific. `instanceof Error` comes first because an `Error` also has a string `message`; checking the generic object case first would work too, but the explicit `Error` branch documents the common case. The object branch needs three conditions — non-null object, `'message' in err`, and a string `message` — because each narrows a little further; `'message' in err` on its own would throw for `null` and be rejected by the compiler for primitives.

`firstLongWord` returns the result of `find` directly: its `string | undefined` type is exactly the contract, so wrapping it adds nothing. `averageOf` handles the empty case first, which avoids the classic `0 / 0 === NaN` result.

**Alternatives.** `averageOf` could throw for an empty array instead of returning `undefined`. Returning `undefined` suits callers for whom "no data" is normal (a dashboard with no readings yet); throwing suits callers for whom it indicates a bug. Either is defensible if the signature says which one you chose.
