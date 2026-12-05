---
title: Changing the caller's data on purpose
kind: challenge
---

Implement:

- `Swap(a, b *int)` — exchanges the two integers.
- `ParseInto(text string, dest *int) error` — parses `text` (surrounding spaces ignored) as an integer and stores it in `*dest`. On any error, `*dest` is left unchanged. A `nil` `dest` is an error, not a panic.
- `MaxPtr(values []int) *int` — a pointer to the largest element **of the slice** (the first one on ties), so that writing through it changes `values`; `nil` for an empty slice.
- `AppendTo(dst *[]string, items ...string)` — appends the non-empty items to the caller's slice.
- `ClearBoard(board *[3][3]rune)` — sets every cell of the caller's board to `'.'`.

## Hints

- Concept: Go passes copies; a pointer lets a function reach the caller's variable, and `&values[i]` is the address of a slice element rather than of a copy.
- Approach: in `ParseInto`, check `dest`, parse into a local variable, and write through the pointer only after success. In `MaxPtr`, loop over indexes and remember the index of the best element. In `AppendTo`, append to `*dst` and store the result back.
- Mechanism: `*a, *b = *b, *a`; `n, err := strconv.Atoi(strings.TrimSpace(text)); if err != nil { return err }; *dest = n`; `return &values[best]`; `*dst = append(*dst, item)`; `board[i][j] = '.'` (a pointer to an array can be indexed directly).

## On success

Your functions change exactly what they are given a pointer to — and nothing when they fail.

## Solution notes

`Swap` uses Go's parallel assignment, which evaluates both right-hand values before assigning either. `ParseInto` follows the pattern of `flag.IntVar` and `json.Unmarshal`: the caller owns the variable, and the function only writes a fully validated value; the `nil` check turns a would-be panic into an error.

`MaxPtr` returns `&values[best]`, the address of an element in the caller's backing array; `&v` from a `range` loop would point at a copy, and the hidden test, which writes through the result, would see the slice unchanged. `AppendTo` needs `*[]string` because `append` may allocate a new backing array, and only a pointer lets the function replace the caller's slice header. `ClearBoard` takes `*[3][3]rune` because arrays are values: a `[3][3]rune` parameter would be a nine-element copy.
