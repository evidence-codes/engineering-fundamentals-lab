---
title: Log levels with iota
kind: challenge
---

Define log levels and functions to work with them:

- A named type `Level` (based on `int`) with constants `Debug`, `Info`, `Warn`, `Error`, in that order, starting at 0, defined with `iota`.
- `ParseLevel(s string) (Level, error)` — accepts `"debug"`, `"info"`, `"warn"`, `"error"` in any letter case and with surrounding spaces; anything else returns an error that includes the input.
- `LevelName(l Level) string` — the lower-case name, or `"unknown"` for any other value.
- `CountAtLeast(levels []Level, min Level) int` — how many entries are at `min` or more severe.

## Hints

- Concept: a named type based on `int` plus `iota` gives you ordered, comparable constants that the compiler keeps separate from plain integers.
- Approach: write the `const` block first; then `ParseLevel` as normalise-then-switch; then `LevelName` as the reverse switch; `CountAtLeast` is a loop with a counter.
- Mechanism: `const ( Debug Level = iota; Info; Warn; Error )` (one per line). `strings.ToLower(strings.TrimSpace(s))` normalises. A `switch` with a `default:` case handles unknown values.
- Mechanism: return `0, fmt.Errorf("unknown level %q", s)` — the zero value plus an error, as in lesson 1.

## On success

You built an ordered enumeration with `iota` and used constants, short declarations and zero values in the places each belongs.

## Solution notes

`iota` makes the order explicit in one place, and because the constants have type `Level`, comparisons such as `level >= min` read naturally and a stray `int` variable cannot be passed by accident without conversion. (Untyped constants like `2` still convert implicitly, which the tests use.)

`ParseLevel` normalises once into a new variable (`name := ...`) and switches on it. On failure it returns the zero `Level` together with a wrapped error; callers must check the error, because the zero value `Debug` is also a valid level — a reason some codebases start real values at `iota + 1` and reserve 0 for "unset". That is a good trade-off to consider when the zero value would be dangerous to misinterpret.

`CountAtLeast` uses a counter declared with `:=` in the function scope and `+=` inside the loop: no shadowing, because the loop body only assigns.

**Alternatives.** A `map[string]Level` lookup replaces the `switch` in `ParseLevel` and a `[]string` indexed by `Level` replaces it in `LevelName`; both are idiomatic. Lesson 21 adds a `String()` method so `fmt` prints names automatically.
