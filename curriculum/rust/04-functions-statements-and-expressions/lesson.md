---
id: rust-04
title: Functions, statements, and expressions
minutes: 55
prerequisites: [rust-03]
status: draft
---

## Objectives

- Distinguish statements from expressions, and explain why most Rust constructs — blocks, `if`, `match` — produce values.
- Predict a function's return value from its final expression, and explain how a trailing semicolon changes it to `()`.
- Use early `return` for guard clauses and expression-oriented style for the main result.
- Read the `E0308` "expected `T`, found `()`" and `E0317` "`if` may be missing an `else` clause" errors and fix their cause.

## Recall before reading

- From lesson 1: why are parameter and return types always written out in Rust signatures?
- From lesson 3: what is the type `()` called, and when does a function return it?
- In TypeScript, can you write `const label = if (ready) { 'go' } else { 'wait' }`? What do you use instead?

## Why this matters

In most languages `if` is a statement and functions need `return`. In Rust, almost everything is an expression that produces a value, and the last expression of a block *is* the block's value. That makes Rust code compact and removes a class of "forgot to assign in one branch" bugs — the compiler requires every branch to produce a value of the same type. It also makes one character significant: a semicolon after the last expression turns the value into `()`. Understanding this model lets you read idiomatic Rust, where `return` usually appears only for early exits, and fix the mismatched-type errors that confuse every newcomer.

## Explanation

### Statements and expressions

A **statement** performs an action and produces no value: `let x = 5;` and an expression followed by `;` are statements. An **expression** evaluates to a value: `5`, `x + 1`, a function call, a block `{ ... }`, `if`, `match`.

```rust
let y = {
    let x = 3;
    x + 1          // no semicolon: this is the block's value
};                 // y == 4
```

Because `let` is a statement, `let a = (let b = 6);` does not compile — unlike C or JavaScript, assignment is not an expression that yields a value you can chain.

### The final expression is the return value

```rust
fn area(width: f64, height: f64) -> f64 {
    width * height
}
```

The body is a block; its final expression is returned. Adding a semicolon — `width * height;` — makes it a statement, the block's value becomes `()`, and the compiler reports `E0308: expected f64, found ()` with the help *remove this semicolon to return this value*.

### `return` for early exits

```rust
fn percent_of(part: f64, total: f64) -> Option<f64> {
    if total == 0.0 {
        return None;                 // guard clause: leave early
    }
    Some(part / total * 100.0)       // the main result, as an expression
}
```

Idiomatic Rust uses `return` for guard clauses and lets the final expression carry the normal result.

### `if` is an expression

```rust
let label = if ready { "go" } else { "wait" };
let fee = if amount > 100.0 { 0.0 } else if express { 9.5 } else { 4.5 };
```

Every branch must produce the same type. An `if` *without* `else` has type `()` — its missing branch produces nothing — so it can only be used where `()` is acceptable. Using one as a value produces `E0317` (`if` may be missing an `else` clause), and an `if` without `else` whose body produces a value in statement position gives `E0308` (expected `()`, found integer).

### Functions

- Parameters are typed; types are never inferred across function boundaries.
- A function with no `-> Type` returns `()`.
- Functions can be declared in any order, and inside other functions.
- `fn fail() -> ! { panic!("...") }` declares a function that never returns (the *never* type), which is why `panic!()` can appear in any branch of an `if` regardless of the other branch's type.

### Expression-oriented style

```rust
fn shipping(weight_kg: f64, express: bool) -> f64 {
    let base = if weight_kg <= 1.0 {
        4.0
    } else if weight_kg <= 5.0 {
        8.0
    } else {
        8.0 + (weight_kg - 5.0).ceil() * 1.5
    };
    if express { base * 2.0 } else { base }
}
```

No mutable variable is needed for `base`: the `if` expression computes it once. The last line is the return value.

## Worked example

**Task.** Grade an exam score from 0 to 100; out-of-range scores are an error.

```rust
fn grade(score: u32) -> Result<char, String> {
    if score > 100 {
        return Err(format!("score {score} is out of range"));
    }
    let letter = match score {
        90..=100 => 'A',
        75..=89 => 'B',
        50..=74 => 'C',
        _ => 'F',
    };
    Ok(letter)
}
```

**Reasoning.**

- The guard clause uses `return` because it leaves the function early; the happy path flows to the final expression `Ok(letter)`.
- `match` is an expression, so `letter` is assigned once, without `mut`. Every arm produces a `char`; the compiler checks that the ranges plus `_` cover every `u32`.
- If the last line were `Ok(letter);`, the function would return `()`, and the compiler would point at the semicolon.

## Guided practice

1. In the challenge, write `round_cents` first. Add a semicolon after its final expression, run, and read the `E0308` help line. Remove it.
2. Write `shipping_cost` with a single `let base = if ... else if ... else ...;` expression and no `mut`.
3. Implement `order_total` by calling the other functions. Use `?` to stop early when the discount is invalid.

## Common mistakes

- **A semicolon after the final expression.** The function then returns `()`.
- **`if` without `else` used as a value.** Every branch must produce the value.
- **Branches with different types.** `if x { 1 } else { 1.5 }` does not compile; Rust does not convert numbers implicitly.
- **`return` everywhere.** It works, but idiomatic Rust reserves it for early exits, which makes the early exits easier to spot.
- **Comparing floats for exact equality after arithmetic.** Round to the precision you mean before comparing or displaying.

## Cross-language connection

TypeScript and Go treat `if` as a statement: TypeScript offers the ternary `cond ? a : b`, and Go has neither (you declare a variable and assign it in each branch). Rust's expression-oriented style resembles the ternary, generalised to blocks, `match` and loops. Go also requires explicit `return`; Rust's implicit final-expression return has no equivalent in either.

## Trace before running

### What is the value and type of each binding?

```rust
let a = { 1 + 2 };
let b = { 1 + 2; };
let c = if a > 2 { "big" } else { "small" };
let d = { let x = a * 2; x - 1 };
```

**Answer.** `a = 3` (`i32`). `b = ()` (the unit type): the semicolon makes `1 + 2;` a statement, so the block has no final expression. `c = "big"` (`&str`). `d = 5` (`i32`): the block declares `x = 6` and evaluates to `x - 1`.

### Why does this fail to compile, and what is the smallest fix?

```rust
fn describe(n: i32) -> &'static str {
    if n < 0 {
        "negative"
    } else if n == 0 {
        "zero"
    }
}
```

**Answer.** `E0317`: `if` may be missing an `else` clause. The chain has no final `else`, so for positive `n` it would produce `()`, which is not a `&'static str`. Adding `else { "positive" }` makes every branch produce a value.

## Explain-back

- Explain the difference between a statement and an expression in Rust, with two examples of each.
- Explain how a single semicolon can change a function's return type, and how the compiler tells you.
- Explain when you would use `return` in Rust and when you would rely on the final expression.

## Review

- immediate: From memory, write a function with a guard clause using `return` and a final expression for the main result.
- 1d: Predict the value of five blocks, some ending in semicolons, and explain each.
- 7d: Rewrite a TypeScript function that assigns a variable in every branch of an `if` as a single Rust `if` expression.
- 30d: Review Rust code you wrote and remove `return` statements that are not early exits.
