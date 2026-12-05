---
title: Readings and running totals
kind: challenge
---

Implement:

- `parse_temperature(input: &str) -> Option<i32>` — accepts strings like `" 21C"`, `"-4C"` or `"30 C"`: surrounding whitespace is ignored, the text must end with `C`, and what remains (trimmed again) must parse as an `i32`. Anything else returns `None`. Use **shadowing** to move through the steps.
- `running_totals(values: &[i32]) -> Vec<i32>` — returns the running sum after each element, e.g. `[3, 4, -2]` → `[3, 7, 5]`.
- `MAX_READINGS` — a `const` of type `usize` with value `24`. `running_totals` must use at most the first `MAX_READINGS` values and ignore the rest.

## Hints

- Concept: a binding only changes if it is declared `mut`; a new `let` with the same name creates a *new* binding instead of changing the old one.
- `str` has `trim`, `strip_suffix` and `parse`. `strip_suffix` returns an `Option<&str>`.
- `parse::<i32>()` returns a `Result`; `.ok()` turns it into an `Option` so you can use `?` in a function returning `Option`.
- For the totals you need one binding that changes and one collection that grows. Both need `mut`.
- `values.iter().take(MAX_READINGS)` stops after the limit.

## On success

You used shadowing for a clean transformation pipeline and `mut` only where values genuinely change — the habit that makes Rust code easy to read.

## Solution notes

`parse_temperature` is three shadowed `let`s — trim, strip the unit, trim again — followed by `parse().ok()`. Each step produces a new value and the old one is never needed, so reusing the name `input` keeps the pipeline readable without names like `trimmed_input`. `strip_suffix('C')?` returns `None` early when the unit is missing, which is exactly the contract.

`running_totals` needs two `mut` bindings: the running `total` and the output `Vec`, because `push` changes it. `iter().take(MAX_READINGS)` enforces the limit without index arithmetic.

**Alternatives.** The totals can be written as an iterator pipeline with `scan`, which lesson 17 covers. The loop version makes the single piece of changing state obvious, which is the point of this lesson.
