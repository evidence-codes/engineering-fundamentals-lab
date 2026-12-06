---
id: rust-12
title: Enums and pattern matching
minutes: 65
prerequisites: [rust-11]
status: draft
---

## Objectives

- Define enums whose variants carry different data (unit, tuple and struct variants), and implement methods on them.
- Write exhaustive `match` expressions using variant patterns, `|` alternatives, ranges, `_` and `..`, and guards.
- Explain why arm order matters, and act on the *unreachable pattern* warning.
- Model states and transitions so that invalid states cannot be represented.

## Recall before reading

- From lesson 11: what does a method with `self` (not `&self`) do to its value?
- From lesson 4: `match` and `if` are expressions. What does that require of every arm?
- From lesson 10: when you match on a `&str`, are you moving or borrowing it?

## Why this matters

Much of programming is handling "one of several kinds": a payment is cash *or* a card *or* a transfer; a request succeeded *or* failed *or* timed out. Rust's enums say this directly. Each variant carries exactly the data that exists in that case, and `match` makes you handle every case, with the compiler checking that you did. When someone adds a variant later, every `match` that does not handle it stops compiling, so the change cannot be forgotten. Rust builds absence (`Option`, lesson 13) and errors (`Result`, lesson 14) out of this same mechanism. It is the core of how Rust programs model data.

## Explanation

### Defining enums

```rust
#[derive(Debug, Clone, PartialEq)]
pub enum Shape {
    Point,                                  // unit variant: no data
    Circle(f64),                            // tuple variant: radius
    Rect { width: f64, height: f64 },       // struct variant: named fields
}

let shapes = [Shape::Point, Shape::Circle(1.5), Shape::Rect { width: 2.0, height: 3.0 }];
```

A value of type `Shape` is exactly one of the variants, with that variant's data. A `Circle` has no `width`, and there is no way to ask for one. Enums can have `impl` blocks and derives like structs.

### `match`

```rust
impl Shape {
    pub fn area(&self) -> f64 {
        match self {
            Shape::Point => 0.0,
            Shape::Circle(r) => std::f64::consts::PI * r * r,
            Shape::Rect { width, height } => width * height,
        }
    }
}
```

Each arm is `pattern => expression`, and all arms produce the same type. Patterns **bind** the variant's data to names (`r`, `width`). Matching on `&self` binds references, so nothing moves out of the shape. The match must be **exhaustive**: leave out a variant and the code does not compile (E0004, *non-exhaustive patterns: `Shape::Rect { .. }` not covered*).

### More pattern forms

```rust
match code {
    200 | 204 => "ok",                       // alternatives
    300..=399 => "redirect",                 // inclusive range (a..b excludes b)
    n if n >= 500 => "server error",          // guard
    _ => "other",                            // anything else, unbound
}

match shape {
    Shape::Rect { width, .. } if *width > 10.0 => "wide",    // `..` ignores remaining fields
    Shape::Circle(_) => "round",                             // `_` ignores a field
    _ => "small",
}
```

A **guard** (`if …`) is checked after the pattern matches; if it is false, matching continues with the next arm. The compiler does not use guards for its exhaustiveness check, so a guarded arm still needs a fallback.

### Arm order

Arms are tried top to bottom, and the first match wins. A general arm before a specific one makes the specific one dead:

```rust
match payment {
    Payment::Card { .. } => 30,
    Payment::Card { international: true } => 150,   // warning: unreachable pattern
    // …
}
```

That is only a **warning**, so the program compiles and computes the wrong fee. Treat *unreachable pattern* as a bug report.

### `matches!` and `if let`

`matches!(value, pattern)` is a `bool`: `matches!(state, State::Done | State::Failed { .. })`. `if let Shape::Circle(r) = shape { … }` handles one variant and ignores the rest. Lesson 13 uses it a lot with `Option`.

### Matching tuples: transitions

Matching on a tuple tests two enums at once, which is a natural way to write a state machine:

```rust
match (light, event) {
    (Light::Red, Event::Timer) => Light::Green,
    (Light::Green, Event::Timer) => Light::Yellow,
    (Light::Yellow, Event::Timer) => Light::Red,
    (_, Event::Fault) => Light::FlashingYellow,
    (state, _) => state,
}
```

### Avoid `_` on your own enums

A final `_` arm makes a `match` exhaustive forever, including for variants added next year, which then silently take the default path. On enums you own, list the variants. Keep `_` for open-ended types such as integers and strings.

## Worked example

**Task.** Represent the result of a delivery attempt and compute the next action.

```rust
#[derive(Debug, PartialEq)]
pub enum Attempt {
    Delivered { signed_by: String },
    NoAnswer { tries: u8 },
    Refused,
    AddressNotFound,
}

pub fn next_action(attempt: &Attempt) -> String {
    match attempt {
        Attempt::Delivered { signed_by } => format!("close: signed by {signed_by}"),
        Attempt::NoAnswer { tries } if *tries < 3 => format!("retry (attempt {})", tries + 1),
        Attempt::NoAnswer { .. } => "return to depot".to_string(),
        Attempt::Refused | Attempt::AddressNotFound => "return to sender".to_string(),
    }
}
```

**Reasoning.**

- Only `Delivered` has a signature and only `NoAnswer` has a try count, so no field is ever "unset".
- The guard `if *tries < 3` picks out the retryable case; the next arm catches the rest of `NoAnswer`. The order of these two arms matters.
- `Refused | AddressNotFound` share an arm. There is no `_`, so a new variant such as `Damaged` will fail to compile here until someone decides what it means.

## Guided practice

1. In the challenge, write `apply` as a match on `(self, event)` with one arm per allowed transition. What should the last arm be?
2. Write `describe`. Put the general `Placed { items }` arm first and read the compiler's warning, then reorder.
3. Write `classify` with range patterns and check the boundaries 199/200 and 599/600.

## Common mistakes

- **A general arm before a specific one.** The specific arm is unreachable, and it is only a warning.
- **`a..b` when you mean `a..=b`.** Exclusive ranges drop the upper boundary.
- **Patterns with the wrong shape** (E0023): the number of fields must match the variant.
- **A catch-all `_` on your own enum**, which hides new variants from the compiler.
- **Optional fields on one struct instead of an enum.** `status: String` plus `tracking: Option<String>` allows "delivered without tracking"; an enum does not.

## Cross-language connection

TypeScript's discriminated unions (TypeScript lesson 9) are the closest relative: `{ type: 'circle'; radius: number } | { type: 'rect'; … }` plus a `switch` on `type`. But exhaustiveness there is opt-in (the `never` check), and the union is only a compile-time view of plain objects. Go has no sum types. The usual substitutes are an interface with one type per variant plus a type switch (Go lesson 17), or a `Kind` constant beside optional fields, and the compiler checks neither for exhaustiveness. Rust's enum is checked everywhere it is matched, and the data in a variant cannot be reached without matching it.

## Trace before running

### What does this return for `Temp(-5)`, `Temp(0)` and `Temp(25)`?

```rust
struct Temp(i32);

fn label(t: Temp) -> &'static str {
    match t {
        Temp(n) if n < 0 => "freezing",
        Temp(0..=15) => "cold",
        Temp(16..=24) => "mild",
        Temp(_) => "hot",
    }
}
```

**Answer.** `"freezing"`, `"cold"` and `"hot"`. The guard catches negative values first; `0` matches `0..=15`; `25` is outside every range and reaches `Temp(_)`. Patterns can match inside tuple structs, not only enums.

### Does this compile?

```rust
enum Level { Low, Medium, High }

fn alarm(level: Level) -> bool {
    match level {
        Level::High => true,
        Level::Low => false,
    }
}
```

**Answer.** No: E0004, *non-exhaustive patterns: `Level::Medium` not covered*. Every variant must be handled.

## Explain-back

- Explain why an enum with data prevents states that a struct with optional fields allows.
- Explain how `match` decides which arm runs, and why an *unreachable pattern* warning means there is a bug.
- Explain when a `_` arm is appropriate and when it is risky.

## Review

- immediate: Write a state machine as a `match` on `(state, event)` with a catch-all that keeps the state.
- 1d: Write patterns with `|`, `..=`, `..` and a guard, and order them correctly.
- 7d: Compare TypeScript's discriminated unions with Rust enums on exhaustiveness and runtime representation.
- 30d: Find a type in your code with a status field and optional fields, and sketch it as an enum.
