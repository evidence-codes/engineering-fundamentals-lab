---
id: rust-03
title: Scalar and compound types
minutes: 60
prerequisites: [rust-02]
status: draft
---

## Objectives

- Choose among Rust's integer and floating-point types, and predict what happens on integer overflow in debug and release builds.
- Use `checked_*`, `saturating_*` and `wrapping_*` arithmetic to make overflow behaviour explicit.
- Distinguish `char` (a Unicode scalar value, single quotes) from `&str` (text, double quotes).
- Build and destructure tuples and fixed-size arrays, and explain why an array's length is part of its type.
- Convert between numeric types with `From`/`TryFrom`, and explain when `as` silently changes a value.

## Recall before reading

- From lesson 1: what does `.len()` count for a `&str` — bytes or characters?
- In TypeScript, what is the largest integer `number` can represent exactly? What happens beyond it?
- In any language you know, what happens when an integer calculation exceeds the type's maximum?

## Why this matters

TypeScript has one number type and Go silently wraps integers on overflow. Rust makes you choose a width for every integer and treats overflow as a bug: in debug builds (and in tests) it panics instead of producing a wrong number. That forces design decisions most languages hide — is a pixel count a `u16` or a `u32`? should a counter saturate or fail? — and it means the compiler and tests can point at the exact operation where a value no longer fits. The same precision applies to text: a single character and a string are different types, and that difference shows up the first time you handle names, emoji or non-English input.

## Explanation

### Integers

| Signed | Unsigned | Size |
|---|---|---|
| `i8` | `u8` | 8 bits (`u8`: 0–255) |
| `i16` | `u16` | 16 bits |
| `i32` | `u32` | 32 bits (`i32` is the default for integer literals) |
| `i64` | `u64` | 64 bits |
| `i128` | `u128` | 128 bits |
| `isize` | `usize` | pointer-sized; `usize` is used for lengths and indexes |

Literals can carry a type suffix (`255u8`) and underscores (`1_000_000`). A literal that does not fit its type, such as `let x: u8 = 300;`, is a compile error.

### Overflow is a bug, unless you say otherwise

```rust
let a: u8 = 200;
let b: u8 = 100;
let c = a + b;            // debug/test build: panic "attempt to add with overflow"
                          // release build: wraps to 44 (unless overflow-checks is enabled)
```

When overflow is an expected possibility, say what you want:

```rust
a.checked_add(b)          // Option<u8>: None on overflow
a.saturating_add(b)       // 255: clamps at the limit
a.wrapping_add(b)         // 44: modular arithmetic, explicitly
```

The common fix for an intermediate result that might not fit is to **widen first**: `u32::from(width) * u32::from(height)`.

### Floating point

`f64` (the default) and `f32` follow IEEE-754, exactly like TypeScript's `number`: `0.1 + 0.2 != 0.3`. Rust never mixes integers and floats implicitly — `2 * 1.5` does not compile; write `2.0 * 1.5` or convert explicitly.

### `bool` and `char`

`bool` is `true` or `false`; `if` conditions must be `bool` (an integer is not "truthy"). A `char` is a **Unicode scalar value**, always 4 bytes, written in single quotes: `'a'`, `'é'`, `'🦀'`. Double quotes always make a `&str`. Methods such as `is_alphabetic`, `is_ascii_digit` and `to_ascii_uppercase` classify and transform characters.

### Tuples

```rust
let reading: (i32, bool) = (21, true);
let (value, verified) = reading;          // destructuring
println!("{}", reading.0);                // field access by position
fn min_max(values: &[i32]) -> (i32, i32) { ... }   // return several values
```

A tuple groups a fixed number of values of possibly different types. The empty tuple `()` is the *unit* type: what a function without a return value returns.

### Arrays

```rust
let days: [&str; 3] = ["mon", "tue", "wed"];
let zeros = [0u8; 16];                    // 16 zeros
let first = days[0];
let len = days.len();                     // 3, known at compile time
```

The length is part of the type: `[i32; 3]` and `[i32; 4]` are different types. Indexing is bounds-checked: `days[5]` with a runtime index panics rather than reading other memory, and `days.get(5)` returns `None`. Growable sequences are `Vec<T>` (lesson 16); slices `&[T]` borrow a view of either (lesson 10).

### Conversions

```rust
let small: u8 = 42;
let wide = u32::from(small);              // always succeeds: widening
let back = u8::try_from(300i32);          // Err(...): does not fit
let truncated = 300i32 as u8;             // 44 — `as` truncates silently
let rounded = 2.9f64 as i32;              // 2 — `as` truncates toward zero
```

Use `From` when a conversion cannot fail and `TryFrom` when it can. `as` is for cases where truncation is what you mean; in other places it hides bugs.

## Worked example

**Task.** Compute the area of a rectangle from two `u16` sides, in a type large enough for any input.

```rust
fn area(width: u16, height: u16) -> u32 {
    u32::from(width) * u32::from(height)
}
```

**Reasoning.**

- The largest product is 65_535 × 65_535 ≈ 4.29 billion, which fits in `u32` (max 4_294_967_295) but not in `u16`.
- Multiplying the `u16` values first and converting the result would overflow *before* the conversion — and panic in tests. Converting each operand first makes the multiplication happen in `u32`.
- `u32::from` documents that the conversion cannot lose information; `width as u32` would also be correct here, but `from` will stop compiling if someone later changes `width` to a type that cannot be widened safely.

## Guided practice

1. In the challenge, start with `to_percent`. Write the naive version in `u16`, run the tests, and read the overflow panic message and its line number.
2. Widen to `u32` before multiplying and rerun; then decide how to convert the final value back to `u8` without `as`.
3. Implement `classify` and test it in your head with `'7'`, `'é'`, `' '` and `'🦀'` before running.

## Common mistakes

- **Converting after the overflow.** `(a * b) as u32` overflows in the narrow type first.
- **Using `as` for conversions that can fail.** It truncates silently; prefer `try_from`.
- **Double quotes for a `char`.** `"a"` is a `&str`; `'a'` is a `char`.
- **Assuming a `char` is a byte.** A `char` is 4 bytes in memory and can be any Unicode scalar value; `"é".len()` is 2 while `'é'` is one `char`.
- **Expecting release and debug builds to behave the same on overflow.** Make overflow explicit with `checked_`/`saturating_`/`wrapping_` operations instead.

## Cross-language connection

TypeScript has one `number` (a double) plus `bigint`; Go has sized integers like Rust but **wraps silently** on overflow (Go lesson 5). Rust's insistence that overflow is either handled explicitly or treated as a bug has no equivalent in the other two tracks. Tuples look like TypeScript's tuple types, but a Rust tuple is a value with a fixed layout, not an array with a typed length.

## Trace before running

### What is the type of each value, and which line does not compile?

```rust
let a = 42;
let b = 3.5;
let c = 'x';
let d = "x";
let e = (200, false);
let f = [1, 2, 3];
let g: u8 = 256;
```

**Answer.** `a: i32` (the default integer type), `b: f64`, `c: char`, `d: &str`, `e: (i32, bool)`, `f: [i32; 3]`. `let g: u8 = 256;` is rejected: *literal out of range for `u8`* (the range is 0–255).

### What does this test do?

```rust
#[test]
fn widen() {
    let w: u16 = 1_000;
    let h: u16 = 100;
    let area: u32 = (w * h).into();
    assert_eq!(area, 100_000);
}
```

**Answer.** It panics with *attempt to multiply with overflow*. `w * h` is computed in `u16` (max 65_535) before `.into()` widens the result. Tests are built with overflow checks, so the overflow is caught at the exact operation. `u32::from(w) * u32::from(h)` passes.

## Explain-back

- Explain what happens on integer overflow in a debug build, a release build, and with `checked_add`, and how you choose between the explicit options.
- Explain the difference between `'a'` and `"a"` in Rust, and what a `char` can hold.
- Explain why `as` can be dangerous for numeric conversions and what to use instead.

## Review

- immediate: Write `area(width: u16, height: u16) -> u32` from memory and explain where the widening must happen.
- 1d: Predict the type of ten literals and expressions, including tuples, arrays, `char` and `&str`.
- 7d: Explain to a Go developer why the same counter code could wrap in Go and panic in a Rust test.
- 30d: Review integer types in a Rust program you wrote and justify each width.
