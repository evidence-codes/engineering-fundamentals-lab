---
title: The counter that never counted
kind: debug
---

`score_words` should give each word a score — its length, plus a bonus of `BONUS` for words longer than five characters — and return the **total**. `longest` should return the longest word (the first one, on ties) or `""` for an empty slice.

The file does not compile. Once it compiles, it still returns wrong answers: one bug is a shadowing mistake that the compiler only warns about. Fix the compile error first, then read the Output tab for warnings — they point at the logic bug.

## Hints

- The first error is `E0384`. Read its `help:` line.
- A `let` inside the loop body creates a new binding each iteration. Does the outer variable ever change?
- In `longest`, compare the lengths carefully: `>` and `>=` produce different results on ties.

## On success

You learned to treat "unused variable" and "does not need to be mutable" warnings as evidence, not noise — they pointed straight at the bug.
