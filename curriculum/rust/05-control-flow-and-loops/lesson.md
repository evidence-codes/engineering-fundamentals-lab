---
id: rust-05
title: Control flow and loops
minutes: 55
prerequisites: [rust-04]
status: draft
---

## Objectives

- Choose between `loop`, `while` and `for`, and explain why `for` over a range or collection is the default.
- Use ranges (`0..n`, `0..=n`, `.rev()`, `.step_by()`) and `enumerate()` instead of manual index arithmetic.
- Return a value from `loop` with `break value`, and exit nested loops with labelled `break 'outer`.
- Recognise two loop bugs Rust makes visible: unsigned underflow in countdowns and off-by-one indexing, both of which panic instead of corrupting memory.

## Recall before reading

- From lesson 4: is `if` a statement or an expression in Rust? What must be true of its branches?
- From lesson 3: what happens in a test build when a `u32` is decremented below zero?
- In TypeScript, how do you leave two nested loops at once?

## Why this matters

Loops are where off-by-one errors, infinite loops and out-of-bounds reads live. Rust addresses them in two ways. First, its idiomatic loop — `for` over a range or an iterator — removes the index arithmetic where most of those bugs come from. Second, when you do use indexes, Rust checks every access at runtime and every arithmetic operation in test builds, so a mistake becomes an immediate panic with a line number rather than silently reading the wrong memory. Learning the loop forms and their failure modes lets you write loops that are correct by construction, and read the panics when they are not.

## Explanation

### Conditions are booleans

```rust
if count > 0 { ... }      // OK
if count { ... }          // error[E0308]: mismatched types: expected `bool`, found integer
```

There is no truthiness: integers, strings and `Option`s are never implicitly true or false.

### `loop`: repeat until `break`, and produce a value

```rust
let mut attempts = 0;
let result = loop {
    attempts += 1;
    if try_connect() {
        break attempts;          // the loop expression evaluates to `attempts`
    }
};
```

`loop` is an expression; `break value` gives it a value. Only `loop` can do this — `break` with a value inside `while` or `for` is error `E0571`, because those loops can also end without a `break`, and then there would be no value.

### `while`: repeat while a condition holds

```rust
let mut n = 10;
while n > 1 {
    n /= 2;
}
```

Use `while` when the number of iterations depends on state you update inside the loop.

### `for`: iterate over ranges and collections

```rust
for i in 0..5 { }            // 0, 1, 2, 3, 4  (end excluded)
for i in 1..=5 { }           // 1 to 5          (end included)
for i in (0..=10).rev() { }  // 10 down to 0
for i in (0..10).step_by(3) { }   // 0, 3, 6, 9
for value in &values { }     // borrows each element (&T)
for (index, value) in values.iter().enumerate() { }
```

`for` cannot run past the end of a range or collection, so it removes the most common off-by-one bugs. Iterating `&values` borrows the collection, so it remains usable after the loop (lesson 8 explains why).

### Labelled breaks and `continue`

```rust
'rows: for row in grid {
    for cell in row {
        if *cell == target {
            found = true;
            break 'rows;          // leaves both loops
        }
        if *cell == 0 {
            continue;             // next cell
        }
    }
}
```

Inside a function, `return` is often clearer than a labelled break.

### Two bugs that panic instead of corrupting data

**Unsigned countdowns.** With `i: u32`, `while i >= 0` is always true (the compiler warns *comparison is useless due to type limits*), and `i -= 1` at zero panics with *attempt to subtract with overflow*. Count down with a range: `for i in (0..=n).rev()`.

**Off-by-one indexing.** `for i in 0..=v.len()` visits one index too many; `v[v.len()]` panics with *index out of bounds: the len is 3 but the index is 3*. Use `0..v.len()`, or better, iterate the collection directly. `v.get(i)` returns `Option<&T>` when an index might be out of range.

## Worked example

**Task.** Find the first pair of positions in a list whose values sum to a target.

```rust
fn pair_with_sum(values: &[i32], target: i32) -> Option<(usize, usize)> {
    for (i, a) in values.iter().enumerate() {
        for (j, b) in values.iter().enumerate().skip(i + 1) {
            if a + b == target {
                return Some((i, j));
            }
        }
    }
    None
}
```

**Reasoning.**

- `enumerate()` gives indexes without manual counters, and `skip(i + 1)` starts the inner loop after the outer element, so a value is never paired with itself and each pair is checked once.
- `return Some((i, j))` exits both loops at once; it is clearer here than a labelled break plus a mutable result variable.
- No indexing (`values[i]`) appears, so the function cannot panic on bounds — the iterators define the bounds.
- The final expression `None` covers the case where the loops finish without finding a pair.

## Guided practice

1. In the challenge, write `countdown` first with a `while` loop over a `u32` and run it with `step` larger than `from`; read the panic. Then rewrite it with a range.
2. Write `collatz_steps` with `loop` and `break steps`, and trace `6` by hand before running.
3. Write `find_in_grid` once with a labelled break and once with `return`. Keep the version you find clearer.

## Common mistakes

- **Integers as conditions.** Compare explicitly: `if count > 0`.
- **`0..=len` ranges for indexes.** The last index is `len - 1`; prefer iterating the collection.
- **Counting down with `u32` and `>= 0`.** Use `(0..=n).rev()`.
- **`break value` in `for`/`while`.** Only `loop` produces a value; use `return` inside functions.
- **Infinite `loop` without a reachable `break`.** Make the exit condition obvious at the top or bottom of the body.

## Cross-language connection

Go has a single `for` keyword covering all three forms (`for {}`, `for cond {}`, `for i := 0; i < n; i++ {}`) plus `for i, v := range xs`, and it also supports labelled `break`. Go does **not** panic on integer underflow — a `uint` countdown wraps to a huge number and the loop keeps going. TypeScript's `for...of` corresponds to Rust's `for item in &collection`; neither TypeScript nor Go has a loop that produces a value.

## Trace before running

### What is the value of `steps`?

```rust
let mut n = 6;
let mut count = 0;
let steps = loop {
    if n == 1 {
        break count;
    }
    n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 };
    count += 1;
};
```

**Answer.** `8`. The sequence is 6, 3, 10, 5, 16, 8, 4, 2, 1 — eight steps. When `n` reaches 1, `break count` ends the loop and makes `8` the value of the `loop` expression.

### What happens when this test runs?

```rust
#[test]
fn countdown() {
    let mut i: u32 = 2;
    let mut seen = Vec::new();
    while i >= 0 {
        seen.push(i);
        i -= 1;
    }
}
```

**Answer.** It pushes 2, 1 and 0, then panics with *attempt to subtract with overflow* on `i -= 1` when `i` is 0. The compiler also warns that `i >= 0` is always true for an unsigned type. `for i in (0..=2).rev()` produces 2, 1, 0 and stops.

## Explain-back

- Explain when you would choose `loop`, `while` and `for`, with an example of each.
- Explain why `break value` works in `loop` but not in `for`.
- Describe two loop bugs that panic in Rust and the loop forms that avoid them.

## Review

- immediate: From memory, write a countdown from `n` to 0 using a range, and a loop that returns a value with `break`.
- 1d: Predict the values produced by five range expressions using `..`, `..=`, `rev` and `step_by`.
- 7d: Explain to a Go developer why the same `uint` countdown loops forever in Go but panics in a Rust test.
- 30d: Review loops in Rust code you wrote and replace manual index arithmetic with iteration where possible.
