---
title: Loops that run too far
kind: debug
---

Four loop helpers:

- `has_ready(states)` — whether any state is `"ready"`.
- `first_negative(values)` — the first negative value, or `0` if there is none.
- `count_down(n)` — `[n, n-1, …, 1, 0]`.
- `index_of(haystack, needle)` — the index of the first match, or `None`.

Two of them do not compile. Once they do, the other two panic in the tests. Rust tests run independently, so each panic is reported for its own test with a message and a line number — read those before changing code.

## Hints

- Concept: Rust conditions must be `bool`, only `loop` can return a value through `break`, and Rust stops at the exact operation that goes out of range instead of producing a wrong value.
- Approach: for each compile error, read the error code and its help line; for each panic, read the message (*subtract with overflow*, *index out of bounds*) and the line, and ask which loop bound is wrong.
- Mechanism: `if found` needs a `bool`; `break *v` inside `for` is `E0571` — use `return *v;`. Count down with `(0..=n).rev()`. Valid indexes are `0..haystack.len()`, or iterate with `enumerate()`.

## On success

You fixed loops that the compiler rejected and loops that ran past their bounds — and saw both kinds of mistake reported precisely instead of silently producing wrong data.

## Solution notes

1. **`if found`** with `found: i32` is `E0308` — Rust has no truthiness. The variable should be a `bool` (or the loop can `return true` as soon as it finds a match).
2. **`break *v` in a `for` loop** is `E0571`: only `loop` can produce a value with `break`, because `for` can also end by exhausting its input. Inside a function, `return *v;` exits with the value.
3. **`count_down`** used `while i >= 0` on a `u32` — always true, as the compiler's *comparison is useless* warning says — and `i -= 1` at 0 panicked with *attempt to subtract with overflow*. `for i in (0..=n).rev()` has no arithmetic to overflow.
4. **`index_of`** looped over `0..=haystack.len()`, one index too many; when the needle was absent it read `haystack[len]` and panicked with *index out of bounds*. Iterating with `enumerate()` makes the bound impossible to get wrong.
