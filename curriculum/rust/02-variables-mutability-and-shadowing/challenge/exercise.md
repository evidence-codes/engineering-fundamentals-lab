---
title: Readings and running totals
kind: challenge
---

Implement:

- `parse_temperature(input: &str) -> Option<i32>` — accepts strings like `" 21C"`, `"-4C"` or `"30 C"`: surrounding whitespace is ignored, the text must end with `C`, and what remains (trimmed again) must parse as an `i32`. Anything else returns `None`. Use **shadowing** to move through the steps.
- `running_totals(values: &[i32]) -> Vec<i32>` — returns the running sum after each element, e.g. `[3, 4, -2]` → `[3, 7, 5]`.
- `MAX_READINGS` — a `const` of type `usize` with value `24`. `running_totals` must use at most the first `MAX_READINGS` values and ignore the rest.

## Hints

- `str` has `trim`, `strip_suffix` and `parse`. `strip_suffix` returns an `Option<&str>`.
- `parse::<i32>()` returns a `Result`; `.ok()` turns it into an `Option` so you can use `?` in a function returning `Option`.
- For the totals you need one binding that changes and one collection that grows. Both need `mut`.
- `values.iter().take(MAX_READINGS)` stops after the limit.

## On success

You used shadowing for a clean transformation pipeline and `mut` only where values genuinely change — the habit that makes Rust code easy to read.
