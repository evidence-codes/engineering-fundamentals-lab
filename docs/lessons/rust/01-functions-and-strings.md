# Rust 01 — Functions, string slices, and owned strings

**IDE exercise:** `rust-day-01-ex-01` · Beginner · 40–55 minutes

## Why this matters
Rust makes ownership and borrowing explicit. A string-formatting function introduces an important distinction: `&str` is a borrowed view of string data, while `String` is an owned, growable string.

## Outcomes
- Read a Rust function signature.
- Distinguish `&str` from `String`.
- Return an owned string.
- Separate computation from printing.

## Recall before reading
1. What does a function parameter represent?
2. How is printing different from returning?
3. Why might a function borrow a string instead of taking ownership?

## 1. Function inputs and outputs
```rust
fn add(left: i32, right: i32) -> i32 {
    left + right
}
```
The arrow declares the return type. Rust returns the final expression when it has no trailing semicolon. A semicolon turns the expression into a statement.

## 2. Borrowed and owned strings
```rust
fn shout(label: &str) -> String {
    format!("{}!", label)
}
```
The function borrows `label` to read it. The `format!` macro creates a new owned `String` for the result.

## 3. Return values, not console output
```rust
fn profile_summary(name: &str, age: u8) -> String {
    format!("{} is {} years old.", name, age)
}
let summary = profile_summary("Ada", 28);
println!("{}", summary);
```
The function returns a value. The caller decides whether to print it. This separation makes computation reusable and testable.

## Trace before running
Predict the exact value returned by `profile_summary("Ada", 28)`. Is it a borrowed `&str` or an owned `String`?

## Guided practice
Write `greeting(name: &str) -> String` returning `"Hello, NAME!"` using `format!`. Do not call `println!` inside the function.

## Independent browser IDE exercise
Open **Rust → Format a learner profile** (`rust-day-01-ex-01`). Accept `&str` and `u8`, return an owned `String`, and match the exact sentence in the prompt.

## Debugging challenge
```rust
fn make_label(name: &str) -> String {
    println!("Hello, {}", name);
}
```
Explain why this does not return a `String`. Correct it and describe the difference between the value printed and the value returned.

## Retrieval challenge
Write a function that accepts `&str` and returns an owned string containing the input surrounded by square brackets. Explain why the caller can keep the result.

## Explain-back
Explain `&str` versus `String`, who owns the returned value, and why the caller can use it after the function returns.

## Completion check
- [ ] Can identify a Rust return type.
- [ ] Understands why the input is borrowed.
- [ ] Returns an owned string using `format!`.
- [ ] Can reproduce the function tomorrow without notes.
