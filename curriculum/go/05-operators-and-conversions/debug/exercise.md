---
title: Conversions that lie
kind: debug
---

Utility functions from a queue worker:

- `Timeout(seconds)` — the given number of whole seconds as a `time.Duration`.
- `Label(id)` — `"job-"` followed by the id in decimal, e.g. `"job-42"`.
- `AverageWait(totalMs, jobs)` — the average wait in milliseconds as a `float64` (`10 ms` over `4` jobs → `2.5`).
- `IsOdd(n)` — whether `n` is odd, for negative numbers too.

The file does not compile. After you fix that, `go test` still refuses to run the tests — read its message. After *that*, two functions return wrong values. For each defect, write down the value the code actually produced and why.

## Hints

- Concept: Go converts only when told to, and a conversion does exactly one thing — it does not round, format or change units for you.
- Approach: read the compile error first, then the `vet` message `go test` prints, then compare each failing test's actual and expected values.
- Mechanism: `time.Duration(seconds) * time.Second`; `strconv.Itoa(id)`; convert to `float64` *before* dividing; `-3 % 2` is `-1`, so test `n%2 != 0`.

## On success

You fixed a unit error, a formatting error, a truncation error and a sign error — each one a conversion or operator doing exactly what Go specifies rather than what was intended.

## Solution notes

1. **`seconds * time.Second`** mixes `int` and `time.Duration` (*mismatched types*). `time.Duration(seconds) * time.Second` converts the count and then applies the unit.
2. **`string(id)`** converts an integer to the character with that code point (`string(42)` is `"*"`). `go test` runs `vet`, which reports *conversion from int to string yields a string of one rune, not a string of digits*, and stops before running tests. `strconv.Itoa(id)` formats the number.
3. **`float64(totalMs / jobs)`** divides integers first: `10 / 4` is `2`, and converting afterwards gives `2.0`. Converting both operands first gives `2.5`.
4. **`n%2 == 1`** is false for negative odd numbers, because `-3 % 2` is `-1` in Go (the remainder takes the dividend's sign). `n%2 != 0` works for every integer.
