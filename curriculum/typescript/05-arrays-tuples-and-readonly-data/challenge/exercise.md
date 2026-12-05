---
title: Collections that are safe to share
kind: challenge
---

Implement four functions. **None may mutate its input** — the hidden tests pass frozen arrays.

- `firstAndCount(items)` — `{ first, count }` for any array, where `first` is `undefined` for an empty array. It must accept `readonly` arrays (the tests pass one at compile time).
- `sortedCopy(values)` — the numbers in ascending numeric order, as a new array.
- `minMax(values)` — a tuple `[min, max]`, or `undefined` for an empty array.
- `parseCoordinate(text)` — parses `"lat,lng"` (spaces allowed) into a **readonly** tuple `[lat, lng]`. Throw a `RangeError` unless there are exactly two numbers, `lat` is within −90..90 and `lng` within −180..180. Callers must not be able to `push` into the result.

## Hints

- Concept: a function that only reads its input should promise that in its type; `readonly T[]` accepts both mutable and read-only arrays and forbids mutation inside the function.
- Approach: change the parameter types to `readonly` first and let the compiler find mutations; then implement each function using methods that return new arrays.
- Mechanism: `toSorted((a, b) => a - b)` sorts numbers into a new array; `Math.min(...values)` works on a read-only array; the return type `readonly [lat: number, lng: number]` makes `push` a compile error.
- Mechanism: `text.split(',')` gives the parts; reject blank parts *before* converting, because `Number('')` is `0`, not `NaN`. Then check `Number.isFinite` and the ranges.

## On success

Your functions can be given any array — mutable, frozen or `as const` — and their callers' data is guaranteed unchanged.

## Solution notes

`firstAndCount` is generic over the element type and takes `readonly T[]`, so it accepts read-only arrays and cannot mutate them. `items[0]` is `undefined` for an empty array at runtime; declaring `first: T | undefined` makes the type honest even though array indexing is not checked by default.

`sortedCopy` uses `toSorted` with a numeric comparator. `minMax` spreads into `Math.min`/`Math.max` after checking for emptiness — `Math.min()` with no arguments returns `Infinity`, which is why the empty case needs its own branch. (For very large arrays, spreading can exceed the call-stack argument limit; a `reduce` avoids that.)

`parseCoordinate` returns `readonly [lat: number, lng: number]`. The labels document the order (latitude first is a frequent source of swapped coordinates) and `readonly` prevents callers from turning a coordinate into a three-element array. Validation rejects blank parts before converting — `Number('')` and `Number('  ')` are `0`, so `",5"` would otherwise parse as `[0, 5]` — and then uses `Number.isFinite`, which rejects `NaN` from unparsable parts and `Infinity`.

**Alternative.** An object `{ lat, lng }` is safer than a tuple when values are passed far from where they are created, because names cannot be swapped silently. Tuples suit short-lived, local pairs.
