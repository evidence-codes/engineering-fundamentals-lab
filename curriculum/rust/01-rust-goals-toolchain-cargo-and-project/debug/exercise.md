---
title: Three compiler errors
kind: debug
---

`order_total` should multiply a quantity by a unit price and `receipt` should describe the order as `"3 × 2.50 = 7.50"` (two decimal places for money values).

The file has three compile errors. Fix them **one at a time**:

1. Run the tests and read only the first error: its code, its span, and its `help:` line.
2. Write down what the compiler is telling you in your own words.
3. Make the smallest change that addresses it, then run again.

Do not change the function signatures.

## Hints

- One error is about the difference between a macro and a function. What character do all formatting macros end with?
- One error is `E0277`. Rust does not convert `u32` to `f64` automatically; use `as` on the operand that needs converting.
- Count the `{}` placeholders and the arguments in the formatting call. Then check the decimal places the tests expect.

## On success

You read each diagnostic as a precise statement of what was wrong, instead of guessing — the most important Rust skill of all.
