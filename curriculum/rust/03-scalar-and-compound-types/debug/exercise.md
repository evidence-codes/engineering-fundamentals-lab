---
title: Types that do not fit
kind: debug
---

These helpers prepare image metadata:

- `initial(name)` returns the upper-case first character of a name, or `'?'` for an empty name.
- `pixel_count(width, height)` returns `width × height` for `u8` sides — up to 255 × 255.
- `to_byte(level)` converts a brightness level to a byte, **clamping** values below 0 to 0 and above 255 to 255.

There are two compile errors and two runtime defects (one panic, one silently wrong value). Fix the compile errors first. Then, for each failing test, decide whether the problem is the *type* chosen for a value or the *conversion* between types.

## Hints

- Concept: in Rust, the type of every value is decided before any arithmetic runs, and overflow and truncation happen in that type.
- Approach: for each function, write down the type of every intermediate expression and its maximum possible value, then compare with the type that holds it.
- Mechanism: `'?'` is a `char` and `"?"` is a `&str`. `u16::from(width) * u16::from(height)` multiplies in `u16`. `300 as u8` is 44, not 255 — use `clamp(0, 255)` before converting, or `u8::try_from` with a fallback.

## On success

You traced each defect to the type of an intermediate value — exactly where Rust's checks report it.

## Solution notes

1. **`"?"` where a `char` is expected** (`E0308`). Double quotes make a `&str`; the function returns `char`, so `'?'` is required.
2. **Returning a `u8` where `u16` is promised** (`E0308`). The compiler suggests `.into()`, which compiles — but then the test panics with *attempt to multiply with overflow*, because `width * height` is still computed in `u8`. Widening each operand first (`u16::from(width) * u16::from(height)`) fixes both: 255 × 255 = 65_025 fits in `u16`.
3. **`level as u8` truncates.** `300 as u8` keeps the low 8 bits (44), and `-5 as u8` is 251. `level.clamp(0, 255) as u8` expresses the contract; here `as` is safe because the clamped value always fits. `u8::try_from(level.clamp(0, 255)).unwrap()` says the same thing more defensively.

Notice that following the compiler's `.into()` suggestion alone did not fix the bug: the compiler can only tell you the types disagree, not *where* the widening should happen.
