---
id: rust-01
title: Rust goals, toolchain, Cargo, and project structure
minutes: 50
prerequisites: []
---

## Objectives

- Explain Rust's central promise — memory safety and data-race freedom without a garbage collector — and what the compiler must check to keep it.
- Use `cargo new`, `cargo build`, `cargo run`, `cargo test`, `cargo check`, `cargo fmt` and `cargo clippy`, and say when each is the right tool.
- Read the structure of a Rust compiler error: error code, primary span, labels, notes and `help:` suggestions.
- Distinguish a function call from a macro invocation and use `println!` and `format!` with positional and formatted arguments.

## Why this matters

Rust moves an entire class of production failures — use-after-free, double free, data races, null dereferences — from run time to compile time. The price is a compiler that rejects programs other languages would accept. Engineers who treat compiler errors as obstacles fight Rust; engineers who read them as precise explanations learn quickly. This lesson sets up the toolchain and, more importantly, the habit of reading every diagnostic carefully.

## Explanation

### What Rust is trying to guarantee

Rust has no garbage collector and no runtime null. Instead, the compiler tracks **who owns each value** and **how long references to it live** (lessons 6–9 and 21). If the compiler cannot prove a program is memory-safe, it refuses to build it. Safe Rust therefore gives you C-like control over memory layout and performance with guarantees that C and C++ cannot offer. When you truly need to step outside those rules, `unsafe` marks the exact spot where a human, not the compiler, is responsible (lesson 45).

### The toolchain

- **`rustup`** installs and updates toolchains (`stable`, `beta`, `nightly`) and components such as `clippy` and `rustfmt`.
- **`rustc`** is the compiler. You rarely call it directly.
- **`cargo`** is the build system and package manager:

| Command | Purpose |
|---|---|
| `cargo new app` / `cargo new --lib lib` | create a binary or library package |
| `cargo check` | type-check without producing a binary — the fastest feedback loop |
| `cargo build` / `cargo build --release` | compile (debug or optimised) into `target/` |
| `cargo run` | build then execute the binary |
| `cargo test` | compile with `#[cfg(test)]` code and run every `#[test]` function |
| `cargo fmt` / `cargo clippy` | format code / run the linter (hundreds of extra checks) |

### Packages, crates and modules

- A **package** is a directory with a `Cargo.toml` manifest (name, version, edition, dependencies).
- A **crate** is a compilation unit. `src/main.rs` is the root of a binary crate; `src/lib.rs` is the root of a library crate. A package may contain both.
- **Modules** (`mod orders;`) organise code inside a crate (lesson 18). Dependencies listed in `Cargo.toml` are downloaded from crates.io and locked in `Cargo.lock`.
- The **edition** (`2015`, `2018`, `2021`, `2024`) selects language-level defaults while keeping all crates interoperable. This course uses the 2021 edition.

### Macros versus functions

`println!`, `format!`, `vec!` and `assert_eq!` end in `!` because they are **macros**: code that expands into other code at compile time. That is how `format!` can accept a variable number of arguments and check, at compile time, that the number of `{}` placeholders matches the arguments.

```rust
let name = "Ada";
let score = 92.456;
let line = format!("{name} scored {:.1} ({} attempts)", score, 3);
// "Ada scored 92.5 (3 attempts)"
```

`{}` uses the `Display` trait, `{:?}` uses `Debug`, `{:.1}` rounds to one decimal place and `{name}` captures a variable in scope by name.

### Reading a compiler error

```
error[E0277]: cannot multiply `u32` by `f64`
 --> src/main.rs:4:23
  |
4 |     let total = count * price;
  |                       ^ no implementation for `u32 * f64`
  |
  = help: the trait `Mul<f64>` is not implemented for `u32`
```

Read it top to bottom: the **code** (`E0277`, explained by `rustc --explain E0277`), the **message**, the **location** (`file:line:column`), the **label** under the exact span, then **help/notes**. Rust never converts numeric types implicitly; you choose the conversion (`count as f64 * price`).

## Worked example

**Task.** Write a function that converts a temperature and formats a sensor reading.

```rust
fn celsius_to_fahrenheit(celsius: f64) -> f64 {
    celsius * 9.0 / 5.0 + 32.0
}

fn format_reading(label: &str, celsius: f64) -> String {
    format!("{label}: {:.1}°C / {:.1}°F", celsius, celsius_to_fahrenheit(celsius))
}
```

**Reasoning.**

1. The parameter and return types are written explicitly. Rust infers types *inside* functions but never across function signatures, so a signature is always a complete contract.
2. The literals are `9.0`, `5.0` and `32.0`, not `9`, `5` and `32`. An integer literal cannot be mixed with an `f64` — the compiler would report a type mismatch rather than silently convert.
3. The last expression in each function has **no semicolon**, so it is the function's return value (lesson 4 explains this in depth).
4. `format!` returns an owned `String`. Returning it is correct; returning a reference to a local `String` would be rejected because the local is dropped when the function ends.

## Guided practice

1. In the challenge, implement `celsius_to_fahrenheit` first and run the tests. Two tests target it directly; the others will still fail. That is expected — work one behaviour at a time.
2. Write `format_reading` using `{:.1}`. Before running, predict the output for `-40.0`. (Celsius and Fahrenheit coincide there.)
3. Add a semicolon after the final expression of a function and read the error (`E0308 mismatched types … expected f64, found ()`). Remove it and explain to yourself what changed.

## Common mistakes

- **Mixing integer and float literals** (`c * 9 / 5`). Rust reports `E0277`; write `9.0` or convert explicitly.
- **Forgetting the `!` on macros.** `println("hi")` looks for a *function* named `println` and fails with `E0423`/`E0425`.
- **Mismatched placeholder counts.** `format!("{} {}", a)` is a compile error, not a runtime surprise.
- **Skimming errors.** The label under the span usually names the fix. Read `help:` lines before changing code.
- **Using `cargo build` for every edit.** `cargo check` gives the same diagnostics much faster.

## Trace before running

### Does this compile? If not, what is the first error and how do you fix it?

```rust
fn average(total: u32, count: u32) -> f64 {
    total / count
}
```

**Answer.** It does not compile: `error[E0308]: mismatched types — expected f64, found u32`. Dividing two `u32` values produces a `u32` (and uses integer division, so `7 / 2` is `3`). Rust will not convert to `f64` for you. A correct version converts both operands first: `total as f64 / count as f64`. Converting only the result (`(total / count) as f64`) would compile but would still truncate.

### What does this program print?

```rust
fn main() {
    let lang = "Rust";
    let year = 2015;
    println!("{lang} 1.0 shipped in {}; {:?} has {} bytes", year, lang, lang.len());
}
```

**Answer.** `Rust 1.0 shipped in 2015; "Rust" has 4 bytes`. `{lang}` captures the variable by name, `{}` uses `Display` for `year`, `{:?}` uses `Debug`, which wraps strings in quotes, and `len()` returns the number of bytes in the UTF-8 string.

## Explain-back

- Explain what Rust guarantees that a garbage-collected language also guarantees, and what Rust guarantees *without* a garbage collector. Where does the work happen instead?
- Describe the difference between `cargo check`, `cargo build` and `cargo test`, and when you would use each in a normal edit–compile–test loop.
- Why are `println!` and `format!` macros rather than functions? Give one error that the macro catches at compile time.

## Review

- immediate: Write `fn kilometres_to_miles(km: f64) -> f64` from memory and a `format!` call that prints the result to two decimal places.
- 1d: Without notes, describe each part of a Rust compiler diagnostic (code, message, location, label, help) and what you do with each.
- 7d: Explain package, crate and module to a colleague, and say which file is the root of a binary crate and which of a library crate.
