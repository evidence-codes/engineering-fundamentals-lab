---
id: rust-09
title: Mutable references and aliasing rules
minutes: 65
prerequisites: [rust-08]
status: draft
---

## Objectives

- Change a value through a mutable reference (`&mut T`) and explain why it must be the only reference while it is in use.
- State the aliasing rule — many shared references **or** one mutable reference — and connect it to the bugs it prevents.
- Read E0596, E0499 and E0502, and fix them by reordering, splitting the work into phases, or changing one place at a time.
- Use `iter_mut`, `retain`, `slice::swap`, `std::mem::take` and `std::mem::swap` to change collections in place.
- Recognise code that changes a copy instead of the value behind the reference.

## Recall before reading

- From lesson 8: while a shared reference exists, what may the owner not do?
- From lesson 2: what does `let mut` allow, and what does it not allow?
- From lesson 7: what happens when you write `let mut x = *r;` for an `i32` behind a reference?

## Why this matters

Shared references let many parts of a program read the same data. Mutable references let one part change it — and Rust makes sure nothing else can look at that data while it changes. This single rule removes a whole family of bugs at compile time: iterating over a vector while pushing to it (which can move the vector's buffer and leave the iterator pointing at freed memory), two handles to the same account that each think they hold the only balance, and, later, data races between threads. The cost is that some code that looks reasonable does not compile. The fixes follow a small number of patterns, and learning them is most of what "fighting the borrow checker" turns into once you understand it.

## Explanation

### `&mut T`: change through a reference

```rust
fn add_bonus(scores: &mut Vec<u32>, bonus: u32) {
    for score in scores.iter_mut() {   // score: &mut u32
        *score += bonus;                // * reaches the value behind the reference
    }
}

let mut scores = vec![10, 20];          // the binding must be mut to lend it mutably
add_bonus(&mut scores, 5);
```

Two things are needed: the owner is declared `mut`, and the reference is created with `&mut`. Without `let mut`, `&mut scores` is E0596 *cannot borrow `scores` as mutable, as it is not declared as mutable*.

`*score += bonus` writes through the reference. A method call such as `score.push(...)` dereferences automatically, so `*` is only needed for operators and assignment.

### The aliasing rule

At any moment, a value may have **either** any number of shared references (`&T`) **or** exactly one mutable reference (`&mut T`) — never both.

```rust
let mut v = vec![1, 2, 3];
let first = &v[0];       // shared borrow
v.push(4);               // error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable
println!("{first}");     // the shared borrow is still in use here
```

This is not pedantry: `push` may reallocate the vector's buffer, and `first` would then point at freed memory. In C++ this compiles and is undefined behaviour.

Two mutable references to the same place are E0499 *cannot borrow … as mutable more than once at a time*. Even for two **different** elements, `&mut v[i]` and `&mut v[j]` conflict, because the compiler checks borrows of `v`, not which index you will use. Change one place at a time, use `v.swap(i, j)`, or use `split_at_mut` when you need two live mutable parts.

### Changing a collection while reading it

```rust
for value in rows.iter() {
    if *value > 10 {
        rows.push(*value / 2);   // E0502: rows is borrowed by the loop
    }
}
```

Split the work into phases: first read and decide, then change.

```rust
let extra: Vec<i32> = rows.iter().filter(|v| **v > 10).map(|v| v / 2).collect();
rows.extend(extra);
```

For removals, `rows.retain(|v| *v >= 0)` does both phases inside one method.

### Moving values out from behind `&mut`

You cannot move out of a mutable reference (the owner would be left with nothing). `std::mem` swaps something valid in:

```rust
let contents = std::mem::take(&mut log);         // log becomes String::new()
let old = std::mem::replace(&mut name, new_name); // put new_name in, get the old value out
std::mem::swap(&mut a, &mut b);                   // exchange two values
```

### Changing a copy by mistake

```rust
for value in values.iter() {
    let mut value = *value;   // a copy of an i32 (lesson 7)
    if value > max {
        value = max;          // changes the copy; warning: value assigned to `value` is never read
    }
}
```

The compiler warns, but it compiles. Iterate with `iter_mut()` and assign through the reference: `*value = max`.

## Worked example

**Task.** Move every overdue task from a `pending` list to an `overdue` list, keeping both in order, without cloning any task.

```rust
fn move_overdue(pending: &mut Vec<String>, overdue: &mut Vec<String>, is_overdue: fn(&str) -> bool) {
    let all = std::mem::take(pending);                 // pending is now empty; we own the tasks
    for task in all {
        if is_overdue(&task) {
            overdue.push(task);                        // move, no clone
        } else {
            pending.push(task);
        }
    }
}
```

**Reasoning.**

- Removing items from `pending` while iterating it is not allowed (E0502). Taking the whole vector out with `mem::take` ends the conflict: the loop iterates a vector we own, and `pending` is free to receive the kept tasks.
- `pending` and `overdue` are two different mutable references, which is fine — they point to different values. A caller cannot pass the same vector for both: `move_overdue(&mut v, &mut v, …)` is E0499 at the call site.
- `fn(&str) -> bool` is a function pointer type; lesson 25 covers closures in parameters.

## Guided practice

1. In the challenge, write `normalise_in_place` with `iter_mut` and then `retain`. Why can those not be one `for` loop that also removes elements?
2. Write `take_log` with `std::mem::take`. Try `let contents = *log;` first and read the error.
3. Write `move_matching`. Predict what happens when a test calls it with the same vector for both arguments — then explain why no such test can exist.

## Common mistakes

- **Forgetting `let mut` on the owner.** E0596.
- **Keeping a shared borrow alive across a change.** Finish reading first, or copy out what you need.
- **Pushing to or removing from a collection inside a `for` loop over it.** Collect first, or use `retain`.
- **Two `&mut` to elements of the same slice.** Change them one at a time, or use `swap` / `split_at_mut`.
- **`let mut x = *r; x = …`.** That changes a copy; assign `*r = …`.

## Cross-language connection

TypeScript and Go allow any number of references to change the same data at any time. TypeScript has no rule against pushing to an array while iterating it (a `for...of` over an array visits pushed elements too); Go's `range` evaluates the slice once, so appended elements are simply not visited. Both compile and behave differently, and neither reports anything. Rust's aliasing rule makes such code a compile error, and the same rule — exclusive access for mutation — is what lets Rust prove the absence of data races between threads (Rust lessons 28–30). Go's race detector finds those problems at run time instead.

## Trace before running

### Does this compile?

```rust
fn main() {
    let mut total = 0;
    let r = &mut total;
    *r += 5;
    total += 1;
    println!("{total}");
}
```

**Answer.** Yes, and it prints `6`. The mutable borrow `r` is last used on the line `*r += 5`, so it has ended before `total += 1` uses `total` directly. If `r` were used again after `total += 1`, the two would overlap and the compiler would report E0503 *cannot use `total` because it was mutably borrowed*.

### What is `v` afterwards?

```rust
let mut v = vec![3, 1, 2];
for x in v.iter_mut() {
    *x *= 10;
}
let last = v.len() - 1;
v.swap(0, last);
let taken = std::mem::take(&mut v[1]);
```

**Answer.** `v` is `[20, 0, 30]` and `taken` is `10`. The loop gives `[30, 10, 20]`, `swap(0, 2)` gives `[20, 10, 30]`, and `mem::take` moves the `10` out of index 1 and leaves `i32::default()`, which is `0`, in its place.

## Explain-back

- Explain the aliasing rule and one concrete memory error it prevents.
- Explain why `for v in rows.iter() { rows.push(...) }` is rejected and two ways to rewrite it.
- Explain what `std::mem::take` does and why moving out of `&mut String` directly is not allowed.

## Review

- immediate: Fix an E0596, an E0499 and an E0502 from memory.
- 1d: Rewrite a loop that removes elements while iterating, once with `retain` and once with two phases.
- 7d: Explain to a Go developer what bug Rust's aliasing rule prevents in `for … range` loops that append.
- 30d: Before the concurrency lessons, re-read the aliasing rule and predict how it applies to two threads.
