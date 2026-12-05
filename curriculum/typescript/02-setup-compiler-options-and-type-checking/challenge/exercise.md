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

- Each `describeError` case corresponds to one runtime check: `instanceof`, `typeof`, and the `in` operator.
- `Array.prototype.find` already returns `T | undefined`, which matches the required return type exactly.
- Handle the empty array before dividing — otherwise you divide by zero and get `NaN`. `reduce` with an initial value of `0` sums safely.
- For the object case, `'message' in err` only works once you know `err` is a non-null object.

## On success

Your code compiles under every strict flag without escape hatches, and each possibly-missing value is handled deliberately.
