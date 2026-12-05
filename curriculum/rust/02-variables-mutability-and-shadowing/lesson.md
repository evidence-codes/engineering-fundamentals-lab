---
id: rust-02
title: Variables, mutability, and shadowing
minutes: 45
prerequisites: [rust-01]
status: draft
---

## Objectives

- Explain why bindings are immutable by default and what `mut` permits.
- Distinguish shadowing (a new binding with the same name) from mutation (changing the value of an existing binding).
- Use shadowing to transform a value through several types without inventing new names.
- Declare constants with `const` and explain how they differ from `let` bindings.

## Recall before reading

- In TypeScript, what is the difference between `const` and `let`? Does `const` make an object immutable?
- Predict: can you declare two variables with the same name in the same function in Rust? What would be the point?
- Where in your own code has a variable changed value in a way that surprised you later?

## Why this matters

In most languages, any variable can change at any time, so a reader must scan an entire function to know a value at a given line. Rust flips the default: a binding never changes unless it is declared `mut`. Combined with shadowing, this makes data flow visible in the code itself. Later, the same idea underpins the borrowing rules — the compiler can only allow safe sharing because it knows which bindings may change.

## Explanation

### Immutable by default

```rust
let attempts = 3;
attempts += 1; // error[E0384]: cannot assign twice to immutable variable `attempts`
```

The compiler's `help:` suggests `let mut attempts = 3;`. Add `mut` only when the binding genuinely needs to change. Unnecessary `mut` produces a warning (`variable does not need to be mutable`), which is the compiler telling you the reader was misled.

### `mut` permits changes, not type changes

A mutable binding keeps its type for its whole life:

```rust
let mut total = 0;      // inferred i32
total += 5;             // fine
total = "five";         // error[E0308]: expected integer, found `&str`
```

### Shadowing

`let` can introduce a **new** binding with the same name as an earlier one. The earlier binding still exists but can no longer be named:

```rust
let input = "  42 ";
let input = input.trim();              // &str
let input: u32 = input.parse().unwrap(); // u32
```

Each `let` creates a new variable — possibly of a different type — and the old one becomes inaccessible. Shadowing is idiomatic for step-by-step transformations ("parse, then validate, then normalise") where the intermediate values have no further use. It is *not* mutation: the earlier value is not changed, and the new binding is itself immutable unless declared `let mut`.

Shadowing is scoped. A `let` inside a block shadows only until the block ends:

```rust
let level = 1;
{
    let level = level + 10; // 11, inside the block only
}
// level is 1 again here
```

### Constants

```rust
const MAX_RETRIES: u32 = 5;
```

- The type annotation is required.
- The value must be computable at compile time (no function calls that run at runtime, unless they are `const fn`).
- Constants can be declared at module level and are inlined wherever they are used.
- Names are `SCREAMING_SNAKE_CASE` by convention.

`static` items also exist (a single memory location for the program's lifetime); they are needed less often and are covered with concurrency later.

### Unused and underscore names

A binding you never read produces `warning: unused variable`. Prefix it with `_` (`let _guard = lock();`) to state that the binding is intentionally unused. A bare `_` pattern discards the value immediately, which matters for values with destructors (lesson 40).

## Worked example

**Task.** Parse a user-entered quantity, clamp it to a maximum, and count how many items were adjusted across a batch.

```rust
const MAX_QUANTITY: u32 = 100;

fn normalise(raw: &str) -> Option<u32> {
    let raw = raw.trim();                    // shadow: &str -> &str
    let quantity: u32 = raw.parse().ok()?;   // shadow: &str -> u32
    let quantity = quantity.min(MAX_QUANTITY);
    Some(quantity)
}

fn count_clamped(inputs: &[&str]) -> usize {
    let mut clamped = 0;                     // mut: this binding really changes
    for input in inputs {
        if let Some(q) = normalise(input) {
            if q == MAX_QUANTITY { clamped += 1; }
        }
    }
    clamped
}
```

**Reasoning.** `raw` and `quantity` are shadowed because each step produces a new value and the old one is never needed again; reusing the name avoids `raw_trimmed`, `quantity_parsed`, `quantity_clamped`. `clamped` is declared `mut` because the loop updates it. The `?` on an `Option` returns `None` early if parsing failed — a preview of lesson 22. Note that a reader can see at a glance which names might change (`mut`) and which are fixed.

## Guided practice

1. In the challenge, write `parse_temperature` using three shadowed `let`s: trim, strip the trailing unit, parse. Run the tests after each.
2. Implement `running_totals` with one `mut` accumulator and a `Vec` you push into. Ask yourself whether the `Vec` binding needs `mut` (it does: `push` changes it).
3. Remove a `mut` that you added, run, and read the error. Add a `mut` you do not need and read the warning in the Output tab.

## Common mistakes

- **Using `mut` to change a value's type.** Shadow with a new `let` instead.
- **Expecting a shadow inside a block to survive the block.** It ends at the closing brace.
- **Confusing shadowing with mutation in loops.** `let total = total + x;` inside a loop body creates a new binding each iteration that disappears at the end of that iteration — the outer `total` never changes.
- **Declaring constants with `let`.** Values used as fixed configuration belong in `const`, with a type, at module level.

## Cross-language connection

TypeScript's `const` prevents *reassignment* of a binding but not mutation of the object it points to (`const arr = []; arr.push(1)` is fine). Rust's immutability is deeper: without `mut`, you cannot change the value through that binding at all, including pushing to a `Vec`. Go has no immutable local variables apart from compile-time `const`s, and shadowing in Go (lesson 9) is a frequent source of bugs rather than an idiom.

## Trace before running

### What does this print?

```rust
fn main() {
    let x = 5;
    let x = x * 2;
    {
        let x = x + 1;
        println!("inner {x}");
    }
    println!("outer {x}");
}
```

**Answer.** `inner 11` then `outer 10`. The second `let x` shadows the first (5 → 10). Inside the block a third binding shadows it again (11), but only until the block ends, after which `x` refers to the binding with value 10.

### Does this compile? What is `total` at the end?

```rust
let numbers = [1, 2, 3];
let total = 0;
for n in numbers {
    let total = total + n;
}
println!("{total}");
```

**Answer.** It compiles (with an unused-variable warning) and prints `0`. Each iteration creates a *new* `total` inside the loop body that shadows the outer one and is dropped at the end of the iteration. The outer `total` is never modified. The fix is `let mut total = 0;` and `total += n;`.

## Explain-back

- Explain the difference between shadowing and mutation, including what happens to the type and to the original value.
- Why does Rust make bindings immutable by default? How does that help a reader and the compiler?
- When would you choose `const` over `let`, and what restrictions does `const` impose?

## Review

- immediate: Write a three-step shadowing chain that turns `" 7 "` into a `u8` and explain the type at each step.
- 1d: Predict the output of a program that shadows a variable inside a block and prints it inside and outside the block.
- 7d: Find the bug in a loop that writes `let sum = sum + x;` and explain it to a colleague using the words "binding" and "scope".
