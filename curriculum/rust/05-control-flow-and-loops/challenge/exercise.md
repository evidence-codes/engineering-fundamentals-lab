---
title: Four kinds of loop
kind: challenge
---

Implement four functions, each best written with a different loop form.

- `sum_positive(values: &[i32]) -> i32` — the sum of the values greater than zero.
- `countdown(from: u32, step: u32) -> Vec<u32>` — from `from` down towards 0 in steps of `step`: `countdown(10, 3)` → `[10, 7, 4, 1]`. Include 0 when reached exactly (`countdown(6, 2)` → `[6, 4, 2, 0]`). A `step` of 0 returns an empty vector. Must not panic for any input.
- `collatz_steps(n: u64) -> Option<u32>` — how many steps the Collatz rule (halve if even, otherwise `3n + 1`) takes to reach 1. `collatz_steps(1)` is `Some(0)`, `collatz_steps(6)` is `Some(8)`, `collatz_steps(0)` is `None`.
- `find_in_grid(grid: &[[u8; 3]; 3], target: u8) -> Option<(usize, usize)>` — the `(row, column)` of the first cell equal to `target`, scanning row by row.

## Hints

- Concept: each loop form states a different stopping rule — `for` stops when a range or collection ends, `while` when a condition fails, `loop` only at an explicit `break` (which can carry a value).
- Approach: `sum_positive` and `find_in_grid` are `for` loops; `countdown` is a `for` over a reversed range; `collatz_steps` repeats until a condition you check inside the body, so `loop` with `break steps` fits.
- Mechanism: `(0..=from).rev().step_by(step as usize)` produces the countdown — but `step_by(0)` panics, so guard it first. `for (r, row) in grid.iter().enumerate()` gives row indexes.
- Mechanism: `break count;` inside `loop` makes `count` the loop's value; `return Some((r, c));` exits nested loops.

## On success

You chose loop forms by their stopping rule and wrote loops that cannot run past their data.

## Solution notes

`sum_positive` iterates `&[i32]` directly, so there is no index to get wrong. `countdown` uses `(0..=from).rev().step_by(step as usize)`: the range includes `from`, reversing walks down to 0, and `step_by` skips — it can never go below zero, so the unsigned underflow that a `while i >= 0 { i -= step }` loop would hit is impossible. `step_by(0)` panics by design, hence the guard.

`collatz_steps` uses `loop` because the stopping condition (`n == 1`) is checked inside the body and the loop produces the step count with `break steps`. The guard for 0 matters: 0 is even, halving gives 0 forever, and the loop would never end.

`find_in_grid` uses `enumerate()` on both levels and `return` to exit both loops at once. A labelled `'rows` break with a mutable `Option` result works too, but needs more state.

**Alternative.** Iterator adaptors express several of these in one line (`values.iter().filter(|v| **v > 0).sum()`), which lesson 17 covers. The explicit loops here make the control flow visible.
