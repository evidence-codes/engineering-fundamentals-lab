---
title: Sensor readings
kind: challenge
---

Implement four functions. Choose types and conversions so that no input in the stated range can overflow.

- `to_percent(value: u16, max: u16) -> Option<u8>` — `value * 100 / max`, rounded down. `None` when `max` is 0 or `value > max`. Must work for all `u16` inputs, e.g. `to_percent(60_000, 60_000)` is `Some(100)`.
- `min_max(readings: [i32; 5]) -> (i32, i32)` — the smallest and largest reading.
- `classify(c: char) -> &'static str` — `"digit"` for ASCII digits, `"letter"` for alphabetic characters (any language), `"space"` for whitespace, otherwise `"other"`.
- `checked_total(values: &[u8]) -> Option<u8>` — the sum, or `None` if it would exceed 255.

## Hints

- Concept: an intermediate result can need more bits than the inputs or the output; overflow is checked at each operation, not at the end.
- Approach: for each function, decide the largest intermediate value and choose a type that holds it; then convert back with a conversion that cannot silently truncate.
- Mechanism: `u32::from(value) * 100` widens before multiplying; `u8::try_from(x).ok()` turns a fallible conversion into an `Option`. Arrays can be iterated with `for r in readings`.
- Mechanism: `char` has `is_ascii_digit()`, `is_alphabetic()` and `is_whitespace()`. For the total, `checked_add` returns `None` on overflow — combine it with `?` inside a function returning `Option`.

## On success

You chose integer widths deliberately and made every possible overflow either impossible or explicit.

## Solution notes

`to_percent` widens both operands to `u32` before multiplying: the largest intermediate value is 65_535 × 100, which overflows `u16` but fits easily in `u32`. After the guards, the result is at most 100, so `u8::try_from(...).ok()` always succeeds — but it states the intent and stays correct if the guards change. `as u8` would compile too and silently truncate if they were ever wrong.

`min_max` starts both values from `readings[0]` (the array always has 5 elements, so indexing cannot fail) and compares each reading. `classify` checks `is_ascii_digit` before `is_alphabetic`; order matters only for readability here, since digits are not alphabetic.

`checked_total` uses `total = total.checked_add(v)?;` — the `?` operator returns `None` from the function as soon as an addition overflows. Lesson 15 covers `?` on `Result` in depth; on `Option` it works the same way.

**Alternatives.** `iter().min()`/`max()` or `fold` are idiomatic for `min_max` (lesson 17). `values.iter().try_fold(0u8, |acc, &v| acc.checked_add(v))` is a one-line `checked_total`.
