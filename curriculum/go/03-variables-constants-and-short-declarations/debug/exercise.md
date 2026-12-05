---
title: The variable that never changed
kind: debug
---

This file tracks requests and reads a limit:

- `Record(n)` adds `n` to a package-level request counter and returns the new total.
- `Average(values)` returns the mean of the values, or an error for an empty slice.
- `LoadLimit(raw)` returns the default limit 10 when `raw` is empty, the parsed number otherwise, and an error when `raw` is not a positive integer.

There are two compile errors and one bug that compiles cleanly. Fix the compile errors one at a time, reading each message; then use the failing test to find the third. For each defect, write down which *scope* the problem is about.

## Hints

- Concept: `:=` always declares at least one new variable in the *current* block. Outside functions it is not allowed at all.
- Approach: for each variable, find where it is declared and in which block, then check whether a later line declares a second variable with the same name.
- Mechanism: package-level variables use `var name type`. `sum := sum + v` inside a loop declares a new `sum` that lives only for one iteration. `limit, err := ...` inside an `if` declares a new `limit` that hides the outer one.

## On success

You found a shadowing bug that the compiler could not report — the kind that survives code review unless you read every `:=` as a declaration.

## Solution notes

1. **`requestCount := 0` at package level** is a syntax error: outside functions every declaration starts with a keyword. `var requestCount int` declares it with the zero value.
2. **`sum := sum + v` in the loop** declares a new `sum` per iteration (initialised from the outer one) and never uses it, so the compiler reports *declared and not used*. `sum += v` assigns to the outer variable.
3. **`limit, err := strconv.Atoi(raw)` inside the `if`** declared a new `limit` that shadowed the outer one. It was used (in the range check), so the program compiled, but the function always returned the default. Declaring a new name (`parsed, err := ...`) and assigning `limit = parsed` fixes it.

The third defect is the important one: the compiler's unused-variable rule caught the second shadowing mistake only because that variable was unused. Shadowing variables that *are* used compile cleanly.
