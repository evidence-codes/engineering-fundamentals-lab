---
id: rust-06
title: "Ownership: values and moves"
minutes: 60
prerequisites: [rust-05]
status: draft
---

## Objectives

- State the three ownership rules and apply them to `String` and `Vec<T>` values.
- Predict where a value is moved: assignment, passing to a function, returning from a function, and `for` loops over a collection.
- Read error E0382 (*use of moved value* / *borrow of moved value*) and E0507 (*cannot move out of index*) and fix them by restructuring, not by guessing.
- Write functions that take ownership, transform a value and give it back.
- Explain when a value is dropped, including when assignment replaces an old value.

## Recall before reading

- From lesson 1: what is the difference between `String` and `&str`? Which one owns its text?
- From lesson 2: what does shadowing with `let` create — a changed variable or a new one?
- From lesson 5: in `for x in values`, what is `x` when `values` is a `&[i32]`?

## Why this matters

Every Rust program you write from here on is shaped by ownership. It is how Rust frees memory without a garbage collector and without manual `free`: each value has exactly one owner, and the value is dropped when its owner goes out of scope. The compiler enforces this, which removes use-after-free and double-free bugs entirely — but it means code that looks harmless in TypeScript or Go, such as using a variable after handing it to a function, does not compile. Learning to read the move rules turns those errors from obstacles into explanations of what your program actually does with its data.

## Explanation

### The rules

1. Each value has one **owner** — a variable, a function parameter, a field, or an element of a collection.
2. There is only one owner at a time.
3. When the owner goes out of scope, the value is **dropped**: its heap memory is freed.

```rust
fn main() {
    let greeting = String::from("hello");   // greeting owns the heap text
    println!("{greeting}");
}                                           // greeting goes out of scope: the String is dropped
```

### A move transfers ownership

```rust
let a = String::from("report");
let b = a;              // ownership moves from a to b
println!("{b}");        // fine
println!("{a}");        // error[E0382]: borrow of moved value: `a`
```

A `String` is a small record on the stack — pointer, length, capacity — pointing to text on the heap. `let b = a` copies that small record and makes `a` unusable. If both stayed usable, both would try to free the same heap memory when they went out of scope. Rust does not copy the heap text implicitly; making a real copy is an explicit choice (`.clone()`, lesson 7).

Integers, `bool`, `char` and other simple fixed-size values are **`Copy`**: assignment duplicates them and the original stays usable. Lesson 7 explains exactly which types are `Copy`. Everything that owns heap memory — `String`, `Vec<T>` — moves.

### Functions take and give ownership

Passing a value to a parameter moves it, exactly like assignment. Returning a value moves it out to the caller.

```rust
fn add_signature(mut body: String) -> String {
    body.push_str("\n-- sent from the lab");
    body                                  // ownership moves back to the caller
}

let draft = String::from("Hi team");
let email = add_signature(draft);         // draft moved in; email owns the result
// draft is unusable here; email is the value now
```

`mut` on a parameter means *this function's binding* may modify the value it now owns. This take-and-return style is legitimate, but verbose; lesson 8 introduces borrowing, which lets a function use a value without taking it.

### Loops move collections

```rust
let words = vec![String::from("a"), String::from("bc")];
for word in words {           // words is moved into the loop; each word is owned in turn
    println!("{}", word.len());
}
println!("{}", words.len());  // error[E0382]: borrow of moved value: `words`
```

`for x in collection` consumes the collection and gives you each element by value. If you need something about the collection afterwards, compute it before the loop: `let count = words.len();`.

Moving the same outer variable inside a loop body fails too: the first iteration already took it. The compiler reports E0382 and labels the move *value moved here, in previous iteration of loop*. It may also suggest `.clone()`; read that as "one possible fix", not "the fix" — usually the loop should assign the result back to the outer variable.

### You cannot move out of an index

```rust
let names = vec![String::from("ada"), String::from("lin")];
let first = names[0];   // error[E0507]: cannot move out of index of `Vec<String>`
```

Moving `names[0]` out would leave a hole in a vector that still owns its other elements. Take ownership of the vector instead, and move elements out of it: `names.into_iter().next()` yields the first element by value, and `names.remove(0)` moves one element out and shifts the rest.

### Assignment drops the old value

```rust
let mut current = String::from("draft one");
current = String::from("draft two");   // "draft one" is dropped right here
```

Assigning to an initialised variable drops the value it previously owned. That is correct and memory-safe, but if you meant to *combine* values, the old one is now gone.

## Worked example

**Task.** Move every non-empty line from an owned list into a report string.

```rust
fn to_report(lines: Vec<String>) -> (String, usize) {
    let total = lines.len();              // read before the loop consumes lines
    let mut report = String::new();
    for line in lines {                   // each line is owned in turn
        if line.is_empty() {
            continue;                     // this line is dropped at the end of the iteration
        }
        report.push_str(&line);
        report.push('\n');
    }
    (report, total)
}
```

**Reasoning.**

- The function takes `Vec<String>` by value, so the caller hands over the lines; nothing is copied.
- `lines.len()` must happen before the loop, because `for line in lines` moves `lines`.
- `report` is declared once outside the loop and modified inside it. Writing `let report = ...` inside the loop would create a new binding each time.
- The tuple moves both results out to the caller.

## Guided practice

1. In the challenge, write `append_line` first, then call it in a chain in your head: `append_line(append_line(String::new(), "a"), "b")`. Where does each `String` live at each step?
2. Implement `take_first` without copying any `String`. Before you run it, predict what happens if you write `let first = items[0];`.
3. In `partition_by_length`, decide where each `String` ends up. Every input string must be moved into exactly one output.

## Common mistakes

- **Using a variable after passing it to a function or a `for` loop.** Read what you need first, or have the function return the value.
- **`let x = v[i];` for a `String` element.** E0507; move out of the owned vector with `into_iter`, `remove` or `swap_remove`.
- **Re-declaring with `let` inside a loop.** It creates a new binding that disappears at the end of the iteration; assign to the outer variable instead.
- **Assigning over a value you meant to keep.** The old value is dropped.
- **Reaching for `.clone()` to silence E0382.** It works, but it copies heap data. First check whether a move, a return, or reordering expresses what you meant.

## Cross-language connection

In TypeScript, `const b = a` for an object makes two references to the same object, and both stay usable; the garbage collector frees the object when no reference remains. In Go, assigning a slice copies a small header that shares the same backing array, and both variables stay usable. Rust's move is not either of those: after `let b = a;`, `a` cannot be used at all, and the value is freed at a point the compiler knows statically. The closest shared idea is that a variable holding a `String` is a small handle to heap data — but only Rust makes the handle's transfer a rule the compiler checks.

## Trace before running

### Does this compile? If so, what does it print?

```rust
fn main() {
    let names = vec![String::from("ada"), String::from("lin")];
    let moved = names;
    let mut names = Vec::new();
    names.push(String::from("bo"));
    println!("{} {}", moved.len(), names.len());
}
```

**Answer.** It compiles and prints `2 1`. `let moved = names;` moves the vector, so the first `names` binding is unusable. `let mut names = Vec::new();` is shadowing: it declares a new variable that happens to have the same name, and it owns a new vector.

### Which line fails to compile, and why?

```rust
fn main() {
    let s = String::from("x");
    let t = s;
    let n: i32 = 5;
    let m = n;
    println!("{n} {m}");
    println!("{s} {t}");
}
```

**Answer.** Only the last `println!` fails, with E0382 *borrow of moved value: `s`*. `String` moves, so `s` is unusable after `let t = s;`. `i32` is `Copy`, so `let m = n;` duplicates the integer and `n` stays valid.

## Explain-back

- Explain what a move is, using the stack record and heap text of a `String`, and why Rust does not let both variables stay usable.
- Explain why `for word in words` makes `words` unusable afterwards, and two ways to get the collection's length.
- Explain why `let first = names[0];` is rejected for `Vec<String>`, and how to take the first element by value.

## Review

- immediate: Without the compiler, mark every move in a 15-line function that passes `String`s between functions.
- 1d: Fix three E0382 errors without using `.clone()`.
- 7d: Explain to a TypeScript developer why `let b = a;` invalidates `a` for a `String` but not for an `i32`.
- 30d: Revisit this lesson after borrowing (lesson 8) and rewrite one take-and-return function to borrow instead.
