---
title: Functions that remember
kind: challenge
---

Implement:

- `Counter() (next func() int, reset func())` — `next` returns 1, 2, 3, … on successive calls; `reset` makes the next call to `next` return 1 again. Counters created by separate calls to `Counter` are independent.
- `Memoize(f func(int) int) (cached func(int) int, calls func() int)` — `cached(n)` returns `f(n)`, calling `f` only the first time it sees each `n`; `calls()` reports how many times `f` has actually run.
- `Compose(fs ...func(string) string) func(string) string` — a function that applies each of `fs` in order, left to right. Composing no functions gives a function that returns its input unchanged.
- `Filter(values []int, keep func(int) bool) []int` — the values for which `keep` returns true, in order. A `nil` `keep` keeps everything.

## Hints

- Concept: a closure keeps the variables it captures alive between calls, and closures created by one call share those variables; a `nil` function value must not be called.
- Approach: declare the counter, the cache map and the call count in the outer function, then return function literals that use them. For `Compose`, return a literal that loops over `fs`.
- Mechanism: `count := 0; next = func() int { count++; return count }; reset = func() { count = 0 }`; `cache := map[int]int{}` with `if v, ok := cache[n]; ok { return v }`; `for _, f := range fs { s = f(s) }`; `if keep == nil || keep(v)`.

## On success

You built state that lives inside functions — counters, caches and pipelines — without a single global variable.

## Solution notes

`Counter` declares `count` once, in the outer function, so `next` and `reset` share it and each call to `Counter` creates a fresh one. `Memoize` captures a map and a counter; the comma-ok lookup distinguishes "cached 0" from "not cached", which matters because `f` may legitimately return 0 — a hidden test checks that.

`Compose` returns a closure over the `fs` slice; with no functions the loop does nothing and the input comes back unchanged. `Filter` treats a `nil` predicate as "keep everything" rather than panicking — a deliberate API decision, documented in the exercise.

**Caution.** The memoized function's map is not safe for use from several goroutines at once; lesson 35 covers mutexes and other ways to share state safely.
