---
title: Appends that went somewhere else
kind: debug
---

Four helpers built on `append`:

- `Doubled(values)` — each value times two.
- `Concat(a, b)` — `a` followed by `b`.
- `Paths(prefix, names)` — one independent slice per name: `prefix` plus that name.
- `Track(log, values...)` — appends the positive values to `log` and returns it.

Two do not compile. Of the others, one has extra values and one gives every result the same last element.

## Hints

- Concept: `append` returns the slice to use from now on, and it writes into spare capacity when there is some. `make([]T, n)` has length `n`, not just room for `n`. Appending one slice to another needs `...`.
- Approach: fix the compile errors from their messages. For `Doubled`, compare the length that `make` gave `out` with where `append` writes. For `Paths`, ask where `append(prefix, name)` writes when `prefix` has spare capacity, and how many results share that place.
- Mechanism: `append(a, b...)`; `log = append(log, v)`; `make([]int, 0, len(values))`; `append(prefix[:len(prefix):len(prefix)], name)`.

## On success

Every `append` now writes where you meant, and its result is kept.

## Solution notes

1. **`append(a, b)`** passed a `[]int` where `append` expects `int` elements: *cannot use b (variable of type []int) as int value in argument to append*. `b...` spreads the slice into individual arguments.
2. **`append(log, v)`** discarded the result: *append(log, v) (value of type []int) is not used*. `append` may return a slice with a new backing array or a new length; the old variable does not change. Write `log = append(log, v)`.
3. **`Doubled`** used `make([]int, len(values))`, which creates `len(values)` zeros, and then appended after them: `[0 0 0 2 4 6]`. Either use `make([]int, 0, len(values))` and `append`, or keep the length and assign `out[i] = v*2`.
4. **`Paths`** appended each name to `prefix`. The test's prefix has length 1 and capacity 8, so every `append(prefix, name)` wrote into the same element, `prefix`'s backing array at index 1. All three results were views of one array, and each showed the last name written. Limiting the capacity with `prefix[:len(prefix):len(prefix)]` forces each `append` to allocate its own array. With a full prefix (`len == cap`) the bug hides, because `append` allocates anyway. That makes it a classic intermittent bug.
