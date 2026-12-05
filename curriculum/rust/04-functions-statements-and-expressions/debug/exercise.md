---
title: Semicolons and missing branches
kind: debug
---

Four small functions:

- `square(x)` returns `x * x`.
- `sign(x)` returns `"positive"`, `"negative"` or `"zero"`.
- `clamp_percent(p)` limits `p` to the range 0–100.
- `average(values)` returns the mean as an `f64` (`[1, 2]` → `1.5`), or `0.0` for an empty slice.

Three of them do not compile; the fourth compiles and returns wrong answers. Fix the compile errors one at a time. For each, say in one sentence whether the problem is a *statement where an expression was needed* or an *expression with the wrong type*.

## Hints

- Concept: a block's value is its last expression; a semicolon turns an expression into a statement, and an `if` without `else` has type `()`.
- Approach: read each error's primary label — it says what type was expected and what was found — then look at the last line of the block it points to.
- Mechanism: `E0308 … found ()` with "remove this semicolon" means the final expression ends in `;`. `E0317` means an `if` used as a value needs an `else`. In `clamp_percent`, a value-producing `if` in the middle of a function needs `return`.
- For `average`, check which type the division happens in before the conversion to `f64`.

## On success

You read each diagnostic as a statement about expressions and their types, and found the bug the compiler could not see.

## Solution notes

1. **`square`**: `x * x;` is a statement, so the body evaluates to `()` while the signature promises `i32` (`E0308`, with the help *remove this semicolon*).
2. **`sign`**: the `if`/`else if` chain has no final `else`, so for zero it would produce nothing (`E0317`). Adding `else { "zero" }` makes it a complete expression.
3. **`clamp_percent`**: `if p > 100 { 100 }` sits in statement position, where an `if` without `else` must have type `()` — but its body is an integer (`E0308: expected (), found integer`). It is an early exit, so it needs `return 100;`, like the first guard. A single expression `p.clamp(0, 100)` is the idiomatic alternative.
4. **`average`**: `sum / values.len() as i32` divides *integers*, so `[1, 2]` gives `1`, and the `as f64` conversion afterwards cannot recover the lost `.5`. Convert before dividing. The empty-slice guard prevents a division by zero (which would panic for integers).
