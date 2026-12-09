---
title: Translated from TypeScript
kind: debug
---

A teammate translated three TypeScript helpers into Go line by line:

```ts
export const shout = (text: string) => text.toUpperCase() + "!";
export const total = (prices: number[]) => prices.reduce((sum, p) => sum + p, 0);
export function average(scores: number[]): number {
  if (scores.length === 0) return 0;
  let sum = 0;
  for (const s of scores) sum += s;
  return sum / scores.length;
}
```

The Go version does not compile. Fix it in two stages:

1. **Make it compile.** Press **Run tests** and read the compiler errors. Fix the **first** one, run again, and repeat — each message names a line, a column and the problem. Do not change what the functions are meant to do.
2. **Make it correct.** Once it compiles, the tests for `Average` still fail. Compare the Go loop and division with the TypeScript above and find two behaviour bugs.

Required behaviour: `Shout("hi")` is `"HI!"`; `Total` of `[1.5, 2.25]` is `3.75`; `Average` of `[4, 6]` is `5`, of `[1, 2]` is `1.5`, and of an empty slice is `0`.

## Hints

- Concept: Go never converts between types for you, and reports unused imports and variables as errors. Every compile error here is one of those two rules.
- Approach: translate each compiler message into plain English ("I can't add a string and a rune", "this int can't hold a float64") and fix only that line. For the runtime bugs, ask what `range` gives you when there is only one loop variable, and what `/` does with two `int`s.
- Mechanism: `"!"` versus `'!'`; `total := 0.0` makes `total` a `float64`; `for _, s := range scores`; `float64(sum) / float64(len(scores))`.

## On success

You read Go compiler errors one at a time and fixed each from its message, then found the two translation bugs that compile cleanly: `range` handing out indexes, and integer division silently dropping the fraction.

## Solution notes

The compile errors, in the order the compiler reports them:

- `"fmt" imported and not used` — the translation imported `fmt` but never calls it. Delete the import.
- `invalid operation: … + '!' (mismatched types string and untyped rune)` — single quotes make a rune (a character code), not a string. Use `"!"`.
- `invalid operation: total += p (mismatched types int and float64)` — `total := 0` infers `int`, because `0` is an integer literal. `total := 0.0` (or `var total float64`) makes it a `float64`; the `return total` error that followed disappears with it.
- `declared and not used: count` — a leftover variable from the TypeScript `scores.length`. Delete it.

The behaviour bugs:

- `for s := range scores` gives the **index** `s`, not the score, so it summed `0 + 1` instead of `4 + 6`. TypeScript's `for (const s of scores)` translates to `for _, s := range scores`.
- `float64(sum / len(scores))` divides two `int`s first — `3 / 2` is `1` — and only then converts. Convert each operand before dividing: `float64(sum) / float64(len(scores))`.

Neither bug is caught by the compiler, which is why both are covered by tests. The first is the single most common mistake TypeScript developers make when reading Go.
