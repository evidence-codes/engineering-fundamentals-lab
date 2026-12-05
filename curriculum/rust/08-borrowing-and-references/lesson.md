---
id: rust-08
title: Borrowing and references
minutes: 65
prerequisites: [rust-07]
status: draft
---

## Objectives

- Pass values by shared reference (`&T`) so a function can read data without taking ownership or cloning it.
- Prefer `&str` and `&[T]` parameters to `&String` and `&Vec<T>`, and explain why both kinds of argument are accepted.
- Return references that borrow from a parameter, and explain why a function cannot return a reference to its own local value (E0515).
- Read E0505 (*cannot move out of … because it is borrowed*) and E0597 (*… does not live long enough*) as statements about which value must outlive which reference.
- Replace take-and-return functions from lesson 6 with borrowing.

## Recall before reading

- From lesson 6: after `consume(words)`, why can you not use `words`?
- From lesson 7: why did `repeat_each(words: &[String], …)` need `.clone()` to fill a `Vec<String>`?
- From lesson 1: which owns its text, `String` or `&str`?

## Why this matters

Ownership alone would force every function to either take a value away from its caller or receive a copy. Borrowing is the third option, and the one you will use most: the caller keeps ownership, the function reads through a reference, and the compiler proves that the reference never outlives the value. That proof is the *borrow checker*. Its errors are precise statements about lifetimes — "this value is dropped while still borrowed", "this value is moved while a reference to it exists" — and once you can read them, they point straight at the design question: who owns this data, and how long does it need to live?

## Explanation

### A reference borrows; it does not own

```rust
fn total_length(words: &[String]) -> usize {
    let mut total = 0;
    for word in words {         // word: &String — a reference into the caller's vector
        total += word.len();
    }
    total
}

let words = vec![String::from("ab"), String::from("c")];
let n = total_length(&words);   // lend the vector
println!("{n} {words:?}");      // words still belongs to us
```

`&words` creates a shared reference. While it exists, the owner keeps the value alive and must not move or change it. When `total_length` returns, the borrow ends. Nothing is dropped, because a reference owns nothing.

You can have any number of shared references at once; lesson 9 adds `&mut`, which allows changes but must be the only reference.

### Accept the most general borrowed type

| Instead of | Prefer | Accepts |
|---|---|---|
| `&String` | `&str` | `&String`, string literals, slices of strings |
| `&Vec<T>` | `&[T]` | `&Vec<T>`, arrays, slices |

`&String` automatically converts to `&str` and `&Vec<T>` to `&[T]` where needed (*deref coercion*), so the slice parameter accepts strictly more callers. Clippy, Rust's linter, warns about `&String` and `&Vec<T>` parameters for this reason.

### Returning a borrow

```rust
fn first_word(text: &str) -> &str {
    text.split_whitespace().next().unwrap_or("")
}
```

The returned `&str` points into `text`, so it is valid as long as the caller's string is. The compiler infers this connection from the signature: one reference in, one reference out, so the output borrows from the input. (Lesson 21 writes that connection out explicitly with lifetime annotations.)

What a function cannot do is return a reference to something it created:

```rust
fn shout(text: &str) -> &str {
    let loud = text.to_uppercase();   // a new String, owned by this function
    &loud                             // error[E0515]: cannot return reference to local variable `loud`
}
```

`loud` is dropped when the function returns, so the reference would dangle. Return the owned value instead: `-> String`.

### Moving while borrowed — E0505

```rust
let first = &words[0];        // borrow into the vector
let total = consume(words);   // error[E0505]: cannot move out of `words` because it is borrowed
println!("{first}");          // ...because the borrow is still used here
```

A move would transfer the vector — and possibly free it — while `first` still points into it. Either finish using the borrow before the move, or change `consume` to borrow (`&[String]`), which is usually what it should have done all along.

### Dropped while borrowed — E0597

```rust
let mut best: Option<&str> = None;
for name in names {
    let trimmed = name.trim().to_string();   // a new String, dropped at the end of each iteration
    best = Some(&trimmed);                    // error[E0597]: `trimmed` does not live long enough
}
```

`best` outlives the loop body, but `trimmed` does not. Here the owned `String` was never needed: `name.trim()` already returns a `&str` that borrows from `name`, which lives as long as `names`.

### Borrow checker errors are about *last use*

A borrow lasts until the reference is last used, not until the end of the block. Reordering so the reference is finished before a move or a change is often all a fix needs.

## Worked example

**Task.** Find the longest line in a log and the number of lines that mention it, without copying any line.

```rust
fn longest_line(log: &str) -> (&str, usize) {
    let mut longest = "";
    for line in log.lines() {             // each line: &str borrowing from log
        if line.len() > longest.len() {
            longest = line;
        }
    }
    let mentions = log.lines().filter(|line| line.contains(longest)).count();
    (longest, mentions)
}
```

**Reasoning.**

- The function only reads the log, so it borrows: `&str`, not `String`.
- Every `&str` the loop sees points into `log`, so `longest` can keep one of them after the loop. No allocation, no clone.
- The return type `(&str, usize)` borrows from `log`; the caller cannot drop or change its log while holding the result, and the compiler enforces that at the call site.
- If the function trimmed each line with `to_string()` before comparing, it would hit E0597 — the owned strings would die inside the loop.

## Guided practice

1. In the challenge, write `longest_word(text: &str) -> &str`. In a quick experiment, call it with a `String` and with a literal: why do both compile?
2. Write `first_error` so it returns a slice of the original line. Which method returns the rest of a string after a prefix, as a borrow?
3. After writing `count_with_prefix`, call it twice with the same vector and then use the vector. Compare with lesson 6's `count_with_separators`, which consumed its input.

## Common mistakes

- **`&String` or `&Vec<T>` parameters.** Use `&str` and `&[T]`.
- **Returning a reference to a value created in the function.** Return the owned value.
- **Creating owned temporaries just to borrow them** (`to_string()` then `&`). Borrow from the original data.
- **Holding a borrow across a move.** Finish with the reference first, or make the callee borrow.
- **Indexing (`&v[0]`) when the collection may be empty.** `v.first()` returns `Option<&T>` and does not panic.

## Cross-language connection

A TypeScript function receiving an array receives a reference to the same array — like a Rust borrow, it does not copy — but nothing stops the callee from keeping that reference forever or the caller from changing the array meanwhile. Go's slices and pointers likewise share memory with no compile-time rule about who may hold them or for how long; the garbage collector keeps the memory alive instead. Rust's `&T` is a reference whose lifetime the compiler checks, so it can never outlive the owner. It is not "a pointer with extra syntax", and it is not TypeScript's object reference.

## Trace before running

### Does this compile? If not, which line is rejected and why?

```rust
fn main() {
    let mut names = vec![String::from("ada")];
    let first = &names[0];
    println!("{first}");
    names.push(String::from("lin"));
    println!("{}", names.len());
}
```

**Answer.** It compiles and prints `ada` then `2`. The borrow `first` is last used in the first `println!`, so it has ended before `names.push` changes the vector. Moving the first `println!` below the `push` would make it an error (lesson 9 explains why a change needs exclusive access).

### Which signature can the body below be given?

```rust
fn domain(email: ???) -> ??? {
    match email.split_once('@') {
        Some((_, rest)) => rest,
        None => "",
    }
}
```

**Answer.** `fn domain(email: &str) -> &str`. `rest` borrows from `email`, and `""` is a string literal that lives for the whole program, so both arms return a `&str` valid as long as `email` is. A `String` return type would require `rest.to_string()` and `String::new()`.

## Explain-back

- Explain what a shared reference allows, what it forbids the owner to do while it exists, and when it ends.
- Explain why `fn f(s: &str) -> &str` can return part of `s` but `fn g(s: &str) -> &str` cannot return `&s.to_uppercase()`.
- Explain E0505 and E0597 in one sentence each, in terms of what would dangle.

## Review

- immediate: Rewrite one take-and-return function from lesson 6 to borrow instead.
- 1d: Fix an E0515, an E0505 and an E0597 without cloning.
- 7d: Explain to a TypeScript developer what the compiler guarantees about a Rust `&T` that it cannot guarantee about a TypeScript reference.
- 30d: After lesson 21, annotate `longest_line`'s signature with explicit lifetimes and check that it means what this lesson said.
