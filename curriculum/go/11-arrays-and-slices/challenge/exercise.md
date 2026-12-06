---
title: Views, copies and fixed grids
kind: challenge
---

Implement four helpers. The comments in the starter state each contract; in short:

- `Window(values, start, size)` — up to `size` elements from `start`, **clipped** to the slice instead of panicking. Bad positions give an empty, non-nil slice. The result is a view: writing to it changes `values`.
- `Chunk(values, size)` — consecutive groups of `size` (the last may be shorter). The groups are **copies**: changing `values` later must not change them. `size < 1` gives `nil`.
- `Rotate(grid)` — a 3×3 array rotated a quarter turn clockwise, as a new array.
- `Unique(values)` — distinct values in order of first appearance, never `nil`.

## Hints

- Concept: a slice expression `values[a:b]` is a view that shares the backing array and panics when `a` or `b` is out of range; `copy` makes independent data; arrays are values, so a function receives and returns its own copy; `nil` and `[]T{}` both have length 0 but are different values.
- Approach: in `Window`, reject bad input first, then compute the end with `min`. In `Chunk`, step `start` by `size` and copy each group into a slice made for it. In `Rotate`, work out where cell `[row][col]` goes by trying a corner.
- Mechanism: `end := min(start+size, len(values)); return values[start:end]`; `chunk := make([]string, end-start); copy(chunk, values[start:end])`; `out[col][2-row] = grid[row][col]`; `out := make([]string, 0, len(values))` plus a `map[string]bool` of seen values.

## On success

You chose deliberately between a view and a copy, and every bound is checked before slicing.

## Solution notes

`Window` returns `values[start:end]`, so the result shares the input's backing array — which the second test checks by writing through it. Clipping with `min(start+size, len(values))` and rejecting negative or too-large starts first is what keeps the slice expression in range; Go panics with *slice bounds out of range* rather than clipping like JavaScript's `slice`. Returning `[]int{}` instead of `nil` makes "empty" explicit, which matters once results are encoded as JSON (`[]` rather than `null`, Go lesson 24).

`Chunk` must copy: `values[start:end]` alone would make every chunk a view of the input, and the test changes the input afterwards. `Rotate` needs no copying code at all, because `[3][3]int` is a value: the parameter is already a copy, and `out` is a new array. Arrays are also comparable with `==`, which the tests use; slices are not. `Unique` starts from `make([]string, 0, len(values))`, which is empty but not `nil`, and keeps a `map[string]bool` of what it has seen.
