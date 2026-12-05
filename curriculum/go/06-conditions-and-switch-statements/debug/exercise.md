---
title: Switches that do not switch
kind: debug
---

Four helpers:

- `HasItems(count)` — whether `count` is greater than zero.
- `Cached(cache, key)` — the cached value, or `"miss"` when the key is absent.
- `IsWeekend(day)` — `true` for `"sat"` and `"sun"`.
- `CountUntilEnd(lines)` — how many lines come before the first `"END"`.

Two functions do not compile. Two compile and return wrong answers. Each defect comes from expecting Go's conditionals to behave like those of another language — for each one, name the language behaviour you think the author expected.

## Hints

- Concept: Go conditions must be booleans, `if`-initialiser variables are scoped to the statement, `switch` cases never fall through, and `break` in a `switch` leaves only the `switch`.
- Approach: fix the compile errors from the compiler's messages; then for each failing test, trace the `switch` by hand with the failing input and see which case body runs.
- Mechanism: `if count > 0`; return `"miss"` after the `if` instead of using `v` outside it; `case "sat", "sun":`; leave the loop with `return count` (or a labelled `break`).

## On success

You fixed four bugs that each came from carrying another language's rules into Go.

## Solution notes

1. **`if count`** is *non-boolean condition in if statement*. JavaScript and C treat non-zero numbers as true; Go requires `count > 0`.
2. **`return v` after `if v, ok := cache[key]; ok { ... }`** is *undefined: v* — the initialiser's variables exist only inside the `if`/`else` statement. The miss case returns `"miss"`, which is what the contract asks for anyway.
3. **`case "sat":` with an empty body** matched `"sat"`, ran nothing, and ended the `switch`; the function then returned `false`. C-family languages fall through to the next case; Go does not. `case "sat", "sun":` lists both.
4. **`break` in the `"END"` case** left the `switch`, not the loop, so lines after `END` were still counted. `return count` stops scanning immediately.
