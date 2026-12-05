---
title: Ranging correctly
kind: challenge
---

Implement:

- `RuneOffsets(s string, r rune) []int` — the byte offsets at which `r` occurs in `s`, in order (an empty, non-nil slice is not required; `nil` is fine when there are none).
- `ApplyDiscount(prices []int, percent int)` — reduces every price **in place** by `percent` percent, rounding down to a whole number of cents: `price - price*percent/100`.
- `SortedKeys(m map[string]int) []string` — the map's keys in ascending order.
- `FirstCleanRow(rows [][]int) int` — the index of the first row that contains no negative numbers, or `-1`. An empty row counts as clean.

## Hints

- Concept: `range` over a string yields byte offsets and runes; over a slice it yields copies; over a map it yields entries in random order.
- Approach: range over the string and compare runes; change prices through their index; collect the keys and sort them; use a labelled `continue` to abandon a row as soon as it contains a negative number.
- Mechanism: `for i, c := range s { if c == r { offsets = append(offsets, i) } }`; `for i := range prices { prices[i] -= prices[i] * percent / 100 }`; `slices.Sort(keys)`; `rows: for i, row := range rows { for _, v := range row { if v < 0 { continue rows } }; return i }`.

## On success

Your loops handle multi-byte text, change the data they are meant to change, and give the same answer every run.

## Solution notes

`RuneOffsets` ranges over the string, so `i` is the byte offset where each rune starts — for `"naïve"`, `'v'` is at offset 4, not 3, because `ï` takes two bytes. `ApplyDiscount` writes through `prices[i]`; ranging with `for _, p := range prices` would modify copies and the hidden test, which checks the caller's slice, would fail. Multiplying before dividing keeps integer precision: `price*percent/100` rounds once, at the end.

`SortedKeys` allocates the slice with `make([]string, 0, len(m))` and sorts it with `slices.Sort` (Go 1.21+); the hidden test uses enough keys that map iteration order alone would almost never come out sorted. `FirstCleanRow` uses a labelled `continue` to leave the inner loop and advance the outer one in one step. **Alternative:** move the inner loop into a helper `hasNegative(row) bool` and write `if !hasNegative(row) { return i }` — often clearer than a label.
