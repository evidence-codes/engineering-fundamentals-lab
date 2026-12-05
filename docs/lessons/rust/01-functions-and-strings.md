# Rust 01 — Functions, string slices, and owned strings

**IDE exercise:** `rust-day-01-ex-01` · **Level:** Beginner · **Estimated time:** 40–55 minutes

## Why this matters

Rust makes ownership and borrowing explicit. Even a small string-formatting function introduces an important distinction: a borrowed string slice (`&str`) can be read without taking ownership, while an owned `String` can be returned to the caller.

## Learning outcomes

You can:
- read a Rust function signature;
- distinguish `&str` from `String`;
- return an owned string from a function;
- use formatting without printing as a side effect.

## Recall before reading

1. What does a function parameter represent?
2. What is the difference between printing a value and returning it?
3. Why might a function borrow a string rather than take ownership of it?

## 1. Function inputs and outputs

```rust
fn add(left: i32, right: i32) -> i32 {
    left + right
}
```

The arrow declares the return type. Rust functions return the final expression when it has no trailing semicolon. Adding a semicolon turns the expression into a statement and changes the function body's value to unit (`()`).

## 2. `&str` and `String`

`&str` is a borrowed view of string data. The function can read it without taking ownership. `String` is an owned, growable string value.

```rust
fn shout(label: &str) -> String {
    format!("{}!", label)
}
```

The `format!` macro creates a new owned `String`. This is appropriate when the function constructs a new result that must outlive the borrowed input.

## 3. Return values, not console output

```rust
fn profile_summary(name: &str, age: u8) -> String {
    format!("{} is {} years old.", name, age)
}
```

This function returns a `String`. The caller chooses whether to print it:

```rust
let summary = profile_summary("Ada", 28);
println!("{}", summary);
```

Separating computation from display makes the function reusable and testable.

## Trace it before running

Predict the exact value returned by `profile_summary("Ada", 28)`. Is the returned value a borrowed `&str` or an owned `String`? Why?

## Guided practice

Write `greeting(name: &str) -> String` that returns `"Hello, NAME!"`. Use `format!`. Do not call `println!` inside the function.

## Independent IDE exercise

Open **Rust → Format a learner profile** in the browser editor. Implement `profile_summary(name, age)`.

Acceptance criteria:
- accept a borrowed name as `&str`;
- accept age as `u8`;
- return an owned `String`;
- match the exact sentence in the exercise prompt.

## Debugging challenge

Why does this not satisfy a function declared to return `String`?

```rust
fn make_label(name: &str) -> String {
    println!("Hello, {}", name);
}
```

Explain the difference between the value printed by `println!` and the value returned by the function. Then correct the function.

## Retrieval challenge

Without looking above, write a function that accepts `&str` and returns an owned string containing the input surrounded by square brackets. Explain why returning a new `String` is useful.

## Explain-back

Explain the distinction between `&str` and `String` in this exercise. Describe who owns the returned value and why the caller can keep using it after the function returns.

## Completion check

- [ ] I can identify the return type in a Rust signature.
- [ ] I understand why the function borrows `&str`.
- [ ] I return an owned `String` using `format!`.
- [ ] I can reproduce the function tomorrow without notes.
