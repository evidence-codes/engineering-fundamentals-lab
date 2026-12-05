---
id: rust-01
title: Functions, string slices, and owned strings
minutes: 60
prerequisites: []
status: draft
---

## Objectives

- Read and write Rust function signatures, and explain why parameter and return types are always written out.
- Distinguish `&str` (a borrowed view of UTF-8 text) from `String` (an owned, growable buffer) and choose the right one for parameters and return values.
- Build new strings with `format!`, `to_string`, `push_str` and `to_uppercase`, and explain why `&str + &str` does not compile.
- Read a Rust compiler diagnostic — error code, primary span, labels and `help:` lines — and act on it.

## Recall before reading

- In TypeScript or JavaScript, what happens in memory when you write `const b = a` where `a` is a string? Do you think Rust does the same?
- Write, without checking, a function signature in any language that takes a name and returns a greeting. Which parts of it describe *who is responsible for the memory*?
- What is the difference between a macro and a function, in any language you know?

## Why this matters

Rust has no garbage collector. Instead, every value has an owner, and the compiler checks that borrowed references never outlive what they point to (lessons 6–9). Strings are where every Rust beginner meets this design first, because Rust has two string types where most languages have one. Choosing between `&str` and `String` in a signature is choosing who owns the text: the caller, or the function's result. Getting that right is the difference between APIs that are pleasant to call and ones that force needless copies — or do not compile at all. This lesson also sets up the habit that makes Rust learnable: reading compiler errors as precise explanations.

## Explanation

### The toolchain in one paragraph

`rustup` installs toolchains; `cargo new app` creates a package with `Cargo.toml` and `src/main.rs`; `cargo check` type-checks quickly; `cargo run` builds and runs; `cargo test` runs `#[test]` functions; `cargo fmt` and `cargo clippy` format and lint. In this course's IDE your file is compiled with `rustc` in test mode, so the hidden tests are your `cargo test`.

### Function signatures are complete contracts

```rust
fn area(width: f64, height: f64) -> f64 {
    width * height
}
```

Rust infers types *inside* function bodies but never across signatures: every parameter and the return type are written out. The last expression without a semicolon is the return value (lesson 4 explains expressions in depth). Rust never converts numeric types implicitly — `u32` and `f64` cannot be multiplied without an explicit `as`.

### Two string types

| | `&str` | `String` |
|---|---|---|
| What it is | a borrowed *view* of UTF-8 bytes stored somewhere else | an owned, heap-allocated, growable UTF-8 buffer |
| Who frees the memory | whoever owns the underlying data | the `String` itself, when it goes out of scope |
| Can it grow? | no | yes (`push_str`, `push`) |
| Literals | `"hello"` has type `&'static str` (stored in the program binary) | create with `String::from("hello")`, `"hello".to_string()`, or `format!` |

A `&String` automatically converts to `&str` where a `&str` is expected (deref coercion), so a function taking `&str` accepts **both** string literals and borrowed `String`s. That makes `&str` the right parameter type whenever the function only reads the text.

Return an owned `String` when the function **creates** new text — the caller then owns it. Return `&str` when the function returns **part of its input** (a trimmed view, a prefix); the compiler then ties the result's validity to the input's.

```rust
fn shout(text: &str) -> String {          // reads input, creates new text
    format!("{}!", text.to_uppercase())
}

fn without_prefix(line: &str) -> &str {   // returns a view into the input
    line.strip_prefix("> ").unwrap_or(line)
}
```

### Building strings

- `format!("{name} is {age}")` returns a new `String` (same syntax as `println!`).
- `let mut s = String::new(); s.push_str("ab"); s.push('c');` grows a buffer in place.
- `&str + &str` does **not** compile: `+` is defined as `String + &str`, which consumes the left `String` and appends to it. Use `format!` or start from an owned `String`.
- `.len()` counts **bytes**, not characters: `"é".len()` is `2`. `.chars()` iterates Unicode scalar values.

### Macros

`println!`, `format!` and `assert_eq!` end in `!` because they are macros: code that expands at compile time. That is how `format!` checks, during compilation, that the number of `{}` placeholders matches the arguments.

### Reading a diagnostic

```
error[E0308]: mismatched types
 --> solution.rs:2:5
  |
1 | fn label() -> String {
  |               ------ expected `String` because of return type
2 |     "items"
  |     ^^^^^^^- help: try using a conversion method: `.to_string()`
  |     |
  |     expected `String`, found `&str`
```

Read top to bottom: the **code** (`rustc --explain E0308` describes it), the **message**, the **location**, the **labels** under each span (here, *why* `String` was expected), then `help:`. The compiler is telling you that a literal is a borrowed view, not an owned buffer.

## Worked example

**Task.** Produce a display label like `"Dr. ADA"` from a title and a name.

```rust
fn display_label(title: &str, name: &str) -> String {
    let name = name.trim();
    let mut label = String::with_capacity(title.len() + name.len() + 1);
    label.push_str(title);
    label.push(' ');
    label.push_str(&name.to_uppercase());
    label
}
```

**Line-by-line reasoning.**

- Both parameters are `&str`: the function only reads them, so callers can pass literals or `&my_string` without giving up ownership.
- `name.trim()` returns a `&str` view into the caller's text — no copy is made. Shadowing `name` keeps the code readable (lesson 2).
- `label` is a new owned `String`, declared `mut` because we append to it. `with_capacity` is an optional optimisation that allocates once.
- `name.to_uppercase()` returns a new `String` (upper-casing can change the byte length, so it cannot be done in place on a borrowed view). `&` borrows it as `&str` for `push_str`.
- The final expression `label` moves ownership of the new `String` to the caller. A simpler, equally correct body is `format!("{title} {}", name.trim().to_uppercase())`.

## Guided practice

1. Before coding the challenge, write down for each function whether it creates new text or returns part of its input. That decides `String` versus `&str` for the return type.
2. Implement `first_word` first; it returns a view, so it needs no allocation at all. Run the tests.
3. Implement `initials` by iterating over `split_whitespace()` and pushing characters into a `String`. Then try writing it with `&str + &str` and read the `E0369` error before reverting.

## Common mistakes

- **Taking `String` parameters for read-only text.** `fn greet(name: String)` forces callers to give up or clone their string. Prefer `&str`.
- **Returning `&str` for newly created text.** The new `String` would be dropped at the end of the function, so the compiler rejects a reference to it — this is the borrow checker protecting you from a dangling pointer.
- **Using `+` on two `&str`.** It is tempting because `+` concatenates strings in JavaScript. Use `format!`.
- **Assuming `.len()` counts characters.** It counts bytes; this matters as soon as text is not ASCII.
- **Skimming diagnostics.** The labels usually explain *why* a type was expected; read them before changing code.

## Cross-language connection

In TypeScript every string is an immutable value managed by the garbage collector, so `const b = a` never raises questions about ownership. Go strings are also immutable, garbage-collected byte sequences, and `strings.Builder` plays the role of a growable buffer. Rust is the only one of the three where the *type* says who owns the memory: `&str` borrows, `String` owns. Do not map `&str` to "a reference type" in the TypeScript sense — the borrow checker gives it compile-time lifetime rules that TypeScript references do not have.

## Trace before running

### Which of these functions compile? For each that does not, what does the compiler say?

```rust
fn a(name: &str) -> String { format!("Hi {name}") }
fn b(name: &str) -> String { "Hi ".to_string() + name }
fn c(name: &str) -> String { "Hi " + name }
fn d() -> &str { let s = String::from("hi"); &s }
```

**Answer.** `a` compiles: `format!` returns a new `String`. `b` compiles: `String + &str` is defined and returns the (reused) `String`. `c` fails with `E0369: cannot add &str to &str`; the `help:` suggests `.to_owned()` on the left operand. `d` fails: first with `E0106 missing lifetime specifier` (there is no input to borrow from), and conceptually because `s` is dropped at the end of the function, so a reference to it would dangle. Return `String` instead.

### What does this print?

```rust
fn main() {
    let word = "naïve";
    let shout = word.to_uppercase();
    println!("{} {} {}", word.len(), word.chars().count(), shout);
}
```

**Answer.** `6 5 NAÏVE`. `len()` counts UTF-8 bytes, and `ï` takes two bytes, so the byte length is 6 while there are 5 characters. `to_uppercase` returns a new owned `String`; `word` is unchanged.

## Explain-back

- Explain the difference between `&str` and `String` in terms of ownership, and give the rule you would use to choose a parameter type and a return type.
- Why does `&str + &str` fail while `format!` works? What does `String + &str` do to its left operand?
- Describe each part of a Rust compiler diagnostic and what you do with each one.

## Review

- immediate: From memory, write `fn shout(text: &str) -> String` and `fn trim_label(text: &str) -> &str`, and explain why their return types differ.
- 1d: Predict whether four short functions mixing `&str`, `String`, `+` and `format!` compile, then explain each result.
- 7d: Explain to a TypeScript developer why Rust has two string types, without claiming that `&str` is "just a reference" like in TypeScript.
