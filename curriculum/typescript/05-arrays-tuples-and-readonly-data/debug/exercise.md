---
title: The helper that changed my data
kind: debug
---

A dashboard uses these helpers:

- `topScores(scores, n)` — the `n` highest scores, highest first. The caller's array must not change.
- `sortedNumbers(values)` — the values in ascending numeric order, as a new array.
- `lastItem(items)` — the last item, or `undefined`, without changing the array.
- `toPair(entry)` — turns `"apples=3"` into the tuple `['apples', 3]`.

Two functions do not compile. The other two compile, but the dashboard shows scores in a strange order and its original data gets reordered after `topScores` runs. Fix all four and keep the signatures.

## Hints

- Concept: some array methods change the array they are called on, and `sort` without a comparator compares elements as strings.
- Approach: fix the compile errors first by reading what each type allows; then, for each failing test, check whether the input array changed and whether the order is numeric.
- Mechanism: `pop` removes the last element (and is unavailable on `readonly` arrays) — read `items[items.length - 1]` or use `items.at(-1)`. A tuple type `[string, number]` allows exactly two elements. `toSorted((a, b) => b - a)` sorts a copy in descending order.

## On success

You fixed two kinds of array bugs: those the type system catches (`readonly`, tuple length) and those only tests catch (in-place mutation, textual sorting).

## Solution notes

1. **`lastItem`** called `pop()` on a `readonly string[]`, which does not have `pop` — the compiler caught an attempted mutation. Even on a mutable array, `pop` would have removed the item from the caller's data. `items.at(-1)` reads the last element.
2. **`toPair`** returned three elements where the tuple type allows two (*Source has 3 element(s) but target allows only 2*). The stray `true` is removed.
3. **`topScores`** compiled because its parameter was a mutable `number[]`, and `scores.sort(...)` reordered the caller's array. `toSorted` (or `[...scores].sort(...)`) sorts a copy. Declaring the parameter `readonly number[]` would have turned this into a compile error — a good reason to make read-only parameters the default.
4. **`sortedNumbers`** used `sort()` without a comparator, so `[10, 9, 100]` sorted as text (`[10, 100, 9]`). It also mutated the input. `toSorted((a, b) => a - b)` fixes both.
