---
title: Numbers that add up
kind: challenge
---

Implement:

- `Percent(part, total int) (int, error)` — `part` as a percentage of `total`, **rounded to the nearest integer** (`1 of 3` → 33, `2 of 3` → 67). Error when `total` is 0.
- `SplitEvenly(totalCents int64, n int) ([]int64, error)` — `n` shares that add up exactly to `totalCents`, differing by at most one cent, with the larger shares first (`1000` among 3 → `[334 333 333]`). Error when `n <= 0`.
- `SetFlag`, `ClearFlag`, `HasFlag` for `uint8` bit flags, using the provided `FlagRead`, `FlagWrite`, `FlagAdmin` constants.
- `SecondsToDuration(seconds float64) time.Duration` — `1.5` → 1.5 s, rounded to the nearest millisecond.

## Hints

- Concept: Go never converts numbers implicitly; integer `/` discards the fraction and `%` gives exactly what was discarded.
- Approach: for `Percent`, convert to `float64` before dividing, then round. For `SplitEvenly`, compute the base share and the remainder with integer operations, then give one extra cent to the first `remainder` shares.
- Mechanism: `math.Round(float64(part) * 100 / float64(total))`; flags use `flags | f`, `flags &^ f` and `flags&f != 0`.
- Mechanism: `time.Duration(math.Round(seconds * 1000)) * time.Millisecond` converts with a unit and rounds to milliseconds.

## On success

Your arithmetic is exact where it must be (money), rounded where it should be (percentages), and every unit conversion is visible in the code.

## Solution notes

`Percent` converts before dividing; with integers, `1 * 100 / 3` is `33` but `2 * 100 / 3` is `66` — truncation, not rounding. `math.Round` rounds half away from zero, and the conversion back to `int` is safe because the result is a whole number.

`SplitEvenly` never touches floating point: integer division gives the base, `%` gives the number of leftover cents, and those go to the first shares, so the sum is exact by construction. The guard prevents the *integer divide by zero* panic.

The flag functions are one operator each: `|` sets, `&^` clears (AND NOT — Go's dedicated operator), and `&` followed by `!= 0` tests. `SecondsToDuration` scales to milliseconds as a float, rounds, converts to `time.Duration` and multiplies by `time.Millisecond` so the unit is explicit. Converting `seconds` straight to `time.Duration` would truncate `1.5` to `1` *nanosecond*.

**Alternatives.** `time.ParseDuration("1.5s")` handles user-facing strings. For money with many currencies, a dedicated type carrying the currency and minor units prevents mixing them up.
