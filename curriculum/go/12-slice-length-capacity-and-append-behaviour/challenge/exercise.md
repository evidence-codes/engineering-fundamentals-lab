---
title: Growing slices on purpose
kind: challenge
---

Implement four helpers whose contracts are about **memory** as much as values. The tests measure allocations and check whose backing array each result uses.

- `Squares(n)` — `[0, 1, 4, …, (n-1)²]` with exactly **one** allocation and a capacity of exactly `n`; `n < 1` gives an empty, non-nil slice.
- `Filter(values, keep)` — the values for which `keep` returns true, in order, reusing `values`' backing array: **zero** allocations.
- `Extend(base, extra...)` — `base` followed by `extra`, never writing into `base`'s spare capacity. Two `Extend` calls on the same `base` must not interfere.
- `Insert(values, i, v)` — `values` with `v` inserted at index `i`, where `i` is clamped to `[0, len(values)]`.

## Hints

- Concept: `append` writes into the backing array when `len < cap` and allocates a new, larger array only when it is full. So capacity decides both how often you allocate and whether two slices end up sharing data.
- Approach: give `make` the final capacity when you know it. Build a filtered slice on top of the input with `values[:0]`. Limit a slice's capacity to its length before appending when the caller's spare capacity must not be touched. For `Insert`, grow by one, shift the tail with `copy`, then write `v`.
- Mechanism: `make([]int, 0, max(n, 0))`; `out := values[:0]`; the full slice expression `base[:len(base):len(base)]`; `values = append(values, ""); copy(values[i+1:], values[i:]); values[i] = v`.

## On success

You decided where each result's memory comes from, and the tests measured it.

## Solution notes

`Squares` uses `make([]int, 0, n)`: length 0, so `append` fills from the start, and capacity `n`, so no `append` ever needs to grow it. `make([]int, n)` followed by `append` would produce `n` zeros followed by the squares. `testing.AllocsPerRun` counts the one allocation.

`Filter` writes the kept values into the start of `values` itself. `out := values[:0]` has length 0 and the full capacity of `values`, and the write position never overtakes the read position, so this is safe. The caller's original slice is overwritten, which is the price of zero allocations; it must be documented, as here.

`Extend` uses the full slice expression `base[:len(base):len(base)]`, which sets the capacity equal to the length. The following `append` must allocate, so the result never shares `base`'s spare capacity. Without it, `a := Extend(base, 1)` and `b := Extend(base, 2, 3)` would both write at `base[2]`, and `a` would silently change. `Insert` appends a placeholder to make room (possibly reallocating), shifts the tail one place right with `copy`, which handles overlapping ranges correctly, and writes the new value. Like `append`, it may change the caller's backing array, which is why it returns the result. `slices.Insert` in the standard library does the same job.
