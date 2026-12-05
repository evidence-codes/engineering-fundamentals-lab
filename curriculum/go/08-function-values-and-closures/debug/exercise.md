---
title: Closures that forget and functions that are not there
kind: debug
---

Four helpers:

- `Labels(values)` — each value formatted as `"#<n>"`: `[3 10]` → `["#3" "#10"]`.
- `NewCounter()` — a function that returns 1, 2, 3, … on successive calls.
- `AboveEach(limits)` — one predicate per limit: predicate `i` reports whether a number is greater than `limits[i]`.
- `Process(items, handle, onDone)` — calls `handle` for each item, then `onDone` with the number of items **if `onDone` is set**.

One does not compile. The other three compile, pass `go vet` and misbehave: one panics, and two return wrong answers.

## Hints

- Concept: function types must match exactly; closures capture variables, so where a variable is declared decides whether it is shared and how long it lives; a `nil` function panics when called.
- Approach: fix the compile error by writing the conversion you need, not by forcing `Map`. For `NewCounter` and `AboveEach`, ask for each variable: how many copies exist, and which closures see each copy? For `Process`, read the panic message.
- Mechanism: a loop that appends `"#" + strconv.Itoa(v)`; move `count := 0` above the `return`; capture `l` (a new variable each iteration) instead of the shared `limit`; `if onDone != nil { onDone(len(items)) }`.

## On success

You fixed four bugs about what a function value is and what a closure remembers.

## Solution notes

1. **`Labels`** passed `strconv.Itoa`, a `func(int) string`, where `Map` expects `func(int) int`: *cannot use strconv.Itoa (value of type func(i int) string) as func(int) int value in argument to Map*. Go never adapts signatures, and `Map` returns `[]int` anyway. A loop that builds `[]string` says what is needed.
2. **`NewCounter`** declared `count := 0` inside the returned function, so every call created a new `count` and returned 1. Declared in `NewCounter`, it is captured once and survives between calls.
3. **`AboveEach`** captured `limit`, a single variable declared before the loop and reassigned each iteration, so every predicate compared against the last limit. Capturing `l`, which Go 1.22+ creates afresh for each iteration, gives each predicate its own limit.
4. **`Process`** called `onDone` unconditionally; passing `nil` (allowed by the description) panicked with *invalid memory address or nil pointer dereference*. A `nil` check makes the callback optional.
