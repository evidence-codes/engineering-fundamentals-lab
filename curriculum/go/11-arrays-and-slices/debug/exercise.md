---
title: Slices that are not what they seem
kind: debug
---

Four small helpers:

- `LastThree(values)` — the last three values as a `[3]int`; with fewer than three, the missing ones at the front are 0.
- `SameOrder(a, b)` — whether two string slices hold the same strings in the same order (`nil` and an empty slice count as equal).
- `Reversed(values)` — a reversed **copy**; `values` must not change.
- `Inner(values)` — all but the first and last elements; empty for fewer than three values.

Two do not compile. Of the others, one changes data it should not, and one panics.

## Hints

- Concept: a slice is not an array and cannot be returned as one; slices cannot be compared with `==`; assigning a slice copies the header, not the elements; slice expressions panic when out of range.
- Approach: read the two compile errors and decide which tool replaces the operation Go refused. For the others, ask what `out := values` shares, and what `len(values)-1` is for an empty slice.
- Mechanism: `var out [3]int; n := min(3, len(values)); copy(out[3-n:], values[len(values)-n:])`; `slices.Equal(a, b)`; `slices.Clone(values)`; a `len(values) < 3` check before slicing.

## On success

You fixed a type mismatch, a forbidden comparison, an accidental alias and an unchecked bound.

## Solution notes

1. **`LastThree`** returned a slice where the signature says `[3]int`: *cannot use values[len(values) - 3:] (value of type []int) as [3]int value in return statement*. An array's length is part of its type. Converting with `[3]int(s)` compiles (Go 1.20+) but panics unless `len(s)` is at least 3, and `len(values)-3` is negative for short input. Copying the available tail into the end of a zero array handles every length.
2. **`SameOrder`** compared slices with `==`: *invalid operation: a == b (slice can only be compared to nil)*. `slices.Equal` compares length and elements, and treats `nil` and empty as equal.
3. **`Reversed`** assigned `out := values`, which copies only the slice header; both share one backing array, so `slices.Reverse(out)` reversed the caller's data too. `slices.Clone` makes a new backing array first.
4. **`Inner`** sliced `values[1:len(values)-1]` without a check. For `[1 2]` that is `values[1:1]` (fine), but for `[1]` it is `values[1:0]` and for `nil` it is `values[1:-1]`: both panic with *slice bounds out of range*. Checking the length first returns an empty slice instead.
