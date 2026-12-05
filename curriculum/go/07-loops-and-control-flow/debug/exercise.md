---
title: Loops that miss
kind: debug
---

Four helpers:

- `Total(values)` — the sum of the values.
- `DoubleAll(values)` — doubles every value in place.
- `CountChar(s, c)` — how many times the character `c` appears in `s`.
- `PairSums(values)` — the sums of adjacent pairs: `[1 2 3]` → `[3 5]`.

One does not compile. Of the other three, one panics and two return wrong results without any error — `go vet` accepts all three.

## Hints

- Concept: unused loop variables do not compile; `range` gives copies of slice elements; indexing a string gives bytes, not characters; reading `values[i+1]` needs a tighter bound.
- Approach: fix the compile error first. Then read the panic message in the output — it names the index and the length — and, for the two silent bugs, run them by hand on the failing test's input.
- Mechanism: `for _, v := range values`; `for i := range values { values[i] *= 2 }`; `for _, r := range s { if r == c { ... } }`; `for i := 0; i < len(values)-1; i++`.

## On success

You fixed four loop bugs — including two that compile, pass `go vet` and only show up in the results.

## Solution notes

1. **`Total`** declared `i` in `for i, v := range values` without using it: *declared and not used: i*. Use `_` for the index.
2. **`DoubleAll`** assigned `v *= 2` to the copy that `range` makes of each element; the slice never changed. Writing `values[i] *= 2` changes the element.
3. **`CountChar`** compared `rune(s[i])` with `c`. `s[i]` is one byte, so for a multi-byte character such as `é` (bytes 195, 169) no single byte equals 233. Ranging over the string decodes runes.
4. **`PairSums`** looped to `i < len(values)` and read `values[i+1]`, which panics on the last iteration: *index out of range [3] with length 3*. The bound is `i < len(values)-1`; for an empty slice that is `-1`, so the loop simply does not run. A panic stops the whole test binary, so any test scheduled after a panicking one does not run at all; the runner reports those as "did not run" rather than letting them count as passed.
