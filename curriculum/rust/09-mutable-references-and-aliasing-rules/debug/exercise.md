---
title: Too many hands on the same data
kind: debug
---

Four helpers that change data:

- `doubled(values)` — the values, each doubled, using `double_in_place`.
- `append_halves(rows)` — appends half of every value above 10 to the end of `rows`: `[4, 12, 30]` → `[4, 12, 30, 6, 15]`.
- `transfer(balances, from, to, amount)` — moves `amount` from one account to another.
- `cap_all(values, max)` — lowers every value above `max` to `max`.

Three do not compile, each with a different borrow error. The fourth compiles with a warning and changes nothing.

## Hints

- Concept: a value can be borrowed mutably only through a `mut` binding; it can have one mutable reference or any number of shared ones, never both; changing a copy does not change the original.
- Approach: for each error, find the two borrows the compiler points at and decide which one can end earlier, or how to do the work in two phases. For `cap_all`, read the warning and ask which value `value = max` changes.
- Mechanism: `let mut result = values;`; collect the halves into a new `Vec` first, then `rows.extend(...)`; `balances[from] -= amount; balances[to] += amount;`; `for value in values.iter_mut() { if *value > max { *value = max; } }`.

## On success

You resolved each borrow conflict by changing one thing at a time, and you fixed a loop that only ever changed copies.

## Solution notes

1. **E0596** in `doubled`: `result` was not declared `mut`, so it could not be lent as `&mut`. Ownership was never the problem; the binding's permission was.
2. **E0502** in `append_halves`: the `for` loop held a shared borrow of `rows` while `push` needed a mutable one. If `push` reallocated, the loop's iterator would point at freed memory. Computing the halves first (`iter().filter().map().collect()`) and then extending ends the shared borrow before the change.
3. **E0499** in `transfer`: `&mut balances[from]` and `&mut balances[to]` were both alive, and the compiler checks borrows of the whole slice, not of individual indexes — it cannot know that `from != to`. Updating one element at a time needs no simultaneous borrows (and is also correct when `from == to`).
4. **`cap_all`** copied each `i32` into a new `mut` variable and changed the copy; the compiler's *value assigned to `value` is never read* warning was the clue. `iter_mut` yields `&mut i32`, and `*value = max` writes to the slice.
