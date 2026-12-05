---
title: The counter that never counted
kind: debug
---

`score_words` should give each word a score — its length, plus a bonus of `BONUS` for words longer than five characters — and return the **total**. `longest` should return the longest word (the first one, on ties) or `""` for an empty slice.

The file does not compile. Once it compiles, it still returns wrong answers: one bug is a shadowing mistake that the compiler only warns about. Fix the compile error first, then read the Output tab for warnings — they point at the logic bug.

## Hints

- Concept: a binding only changes if it is declared `mut`; a new `let` with the same name creates a *new* binding instead of changing the old one.
- The first error is `E0384`. Read its `help:` line.
- A `let` inside the loop body creates a new binding each iteration. Does the outer variable ever change?
- In `longest`, compare the lengths carefully: `>` and `>=` produce different results on ties.

## On success

You learned to treat "unused variable" and "does not need to be mutable" warnings as evidence, not noise — they pointed straight at the bug.

## Solution notes

The compile error (`E0384`) came from `score += BONUS` on an immutable binding; `let mut score` fixes it. The real bug was quieter: `let total = total + score;` inside the loop created a new binding each iteration that disappeared at the end of the iteration, so the outer `total` stayed `0`. The compiler's `unused variable` warning pointed straight at it. The fix is `let mut total = 0;` outside and `total += score;` inside.

`longest` used `>=`, so a later word of equal length replaced an earlier one, contradicting "first on ties". Using `>` keeps the first.

**Habit.** Treat "unused variable" and "does not need to be mutable" warnings as evidence. They often mean your mental model of which binding changes is different from the code's.
