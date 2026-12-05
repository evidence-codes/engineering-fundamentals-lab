---
id: rust-07
title: Clone, Copy, and stack versus heap intuition
minutes: 55
prerequisites: [rust-06]
status: draft
---

## Objectives

- Explain the difference between a value's fixed-size part (usually on the stack) and the data it owns on the heap, using `String` and `Vec<T>` as examples.
- Name the common `Copy` types and predict when assignment copies instead of moving.
- Use `.clone()` deliberately when two independent owners are needed, and estimate what it costs.
- Read E0204 (*the trait `Copy` cannot be implemented for this type*) and explain why a type that owns heap data cannot be `Copy`.
- Recognise bugs where a copy or clone receives a change that was meant for the original.

## Recall before reading

- From lesson 6: what happens to `a` after `let b = a;` when `a` is a `String`? And when `a` is an `i32`?
- From lesson 3: what types does an array `[i32; 4]` and a tuple `(u8, bool)` contain, and are their sizes known at compile time?
- From lesson 6: which compiler error did using a moved value produce?

## Why this matters

Lesson 6 showed that `String` moves and `i32` does not. This lesson explains why, and that reason predicts every other case: a value whose bits fully describe it can be duplicated by copying the bits; a value that owns memory elsewhere cannot, because two owners would free the same memory. `.clone()` makes a real, independent duplicate when you need one. It is also the most common way Rust beginners silence the compiler without understanding it, which hides both performance costs and logic bugs where the change goes to the copy.

## Explanation

### Fixed-size part and heap part

```rust
let n: i32 = 7;                       // 4 bytes, entirely in the variable
let s = String::from("hello");        // 24 bytes in the variable (pointer, length, capacity)
                                      // + 5 bytes of text on the heap
```

Every Rust type has a size known at compile time: `std::mem::size_of::<i32>()` is 4, and `size_of::<String>()` is 24 on a 64-bit machine, **whatever the string's length**. Local variables store that fixed-size part — typically on the stack. Types that hold a variable amount of data, such as `String` and `Vec<T>`, keep it on the heap and store a pointer to it.

This is an intuition, not a law: the compiler may keep values in registers, and a `String` inside a `Vec` lives on the heap with the vector's elements. What matters is the distinction between *the bits of the value* and *memory the value owns*.

### `Copy`: duplicating the bits is enough

A type is `Copy` when copying its bits produces a fully independent value. Assignment, passing as an argument and returning then copy instead of moving, and the original stays usable.

- Copy: all integers and floats, `bool`, `char`, shared references `&T`, and tuples and arrays whose elements are all `Copy` — `(i32, bool)`, `[u8; 16]`.
- Not Copy: `String`, `Vec<T>`, `Box<T>`, `&mut T`, and anything containing one of them — `(i32, String)` is not `Copy`.

```rust
let a = [1, 2, 3];
let mut b = a;        // copies all three integers
b[0] = 99;
println!("{a:?} {b:?}");  // [1, 2, 3] [99, 2, 3]
```

Note the consequence: `let mut b = a;` with an array of integers gives you a **separate** array. Changing `b` never changes `a`.

### Why `String` cannot be `Copy`

Copying a `String`'s 24 bytes would give two values with the same heap pointer. When both went out of scope, the text would be freed twice. So `String` moves, and the compiler rejects any attempt to make a type `Copy` when it contains a non-`Copy` field:

```rust
#[derive(Clone, Copy)]          // error[E0204]: the trait `Copy` cannot be implemented for this type
struct Label { text: String, priority: u8 }
```

(`struct` groups named fields; lesson 11 covers structs in full. `#[derive(...)]` asks the compiler to generate standard trait implementations — here, `Clone` and `Copy`.)

### `Clone`: an explicit, possibly expensive duplicate

```rust
let original = String::from("draft");
let mut copy = original.clone();   // allocates new heap memory and copies the text
copy.push_str(" v2");
println!("{original} / {copy}");   // draft / draft v2
```

`.clone()` is always visible in the code, because it can cost an allocation and a copy proportional to the data — cloning a `Vec<String>` clones every string. Cloning is the right tool when you genuinely need two independent owners: keeping a backup before editing, or calling a function that takes ownership several times. It is the wrong tool when you only need to read a value (borrow it — lesson 8) or when you meant to modify the original.

### Changes go to whichever value you changed

```rust
fn add_tag(tags: Vec<String>, tag: &str) -> Vec<String> {
    let mut updated = tags.clone();
    updated.push(tag.to_string());
    tags                      // the original, without the new tag
}
```

This compiles without warnings. The clone did exactly what clones do: it made a separate vector, and the change went there. If the function owns `tags`, it can modify it directly — no clone needed.

## Worked example

**Task.** Record every intermediate state of a text as additions are applied: `history("a", &["b", "c"])` is `["a", "ab", "abc"]`.

```rust
fn history(start: String, additions: &[&str]) -> Vec<String> {
    let mut current = start;                 // start moves in; no copy
    let mut states = Vec::with_capacity(additions.len() + 1);
    for addition in additions {
        states.push(current.clone());        // a snapshot: a genuine second owner
        current.push_str(addition);          // keep changing the working value
    }
    states.push(current);                    // the final state moves in: no clone
    states
}
```

**Reasoning.**

- Each snapshot must stay as it was while `current` keeps changing, so it needs its own heap buffer: `.clone()` is the right tool here, and it is used once per snapshot.
- The final state is not needed anywhere else, so it is moved into the vector instead of cloned. Asking "who still needs this value afterwards?" for each clone is how you find the unnecessary ones.
- `with_capacity` reserves room for every state up front; it does not affect correctness, only how often the vector reallocates.
- `&[&str]` is a read-only view of string slices the caller owns; nothing here takes ownership of them.

## Guided practice

1. In the challenge, write `stack_sizes` and predict the three numbers before running. Why does the size of `String` not depend on its contents?
2. Write `scale_points` and use the original array after calling it in a quick experiment. Why does that compile?
3. In `repeat_each`, you have a `&[String]` — a read-only view of strings you do not own. Why do you need `.clone()` to put them into a new `Vec<String>`?

## Common mistakes

- **`.clone()` to silence E0382.** It compiles; check whether a move, a reorder, or (from lesson 8) a borrow says what you meant.
- **Changing a copy or clone, then returning the original.** Return the value you changed, or change the value you own.
- **Expecting `let b = a;` to alias an array of integers.** It copies; changes to `b` do not affect `a`.
- **Deriving `Copy` for a type with a `String` or `Vec` field.** E0204: derive `Clone` only.
- **Cloning large collections inside loops.** Each clone copies everything.

## Cross-language connection

In TypeScript, `const b = a` for an array makes `b` refer to the *same* array, and `[...a]` or `structuredClone(a)` makes a copy. In Go, assigning an array copies it (like Rust's `Copy` arrays), while assigning a slice copies only the header and shares the elements. Rust's array copy behaves like Go's array copy; Rust's `Vec` never shares — it moves, or you `.clone()` it. "Assignment shares" is TypeScript's default and the one Rust never does implicitly.

## Trace before running

### What does this print?

```rust
fn main() {
    let a = [10, 20, 30];
    let mut b = a;
    b[1] = 0;
    let v = vec![10, 20, 30];
    let mut w = v.clone();
    w[1] = 0;
    println!("{:?} {:?} {:?} {:?}", a, b, v, w);
}
```

**Answer.** `[10, 20, 30] [10, 0, 30] [10, 20, 30] [10, 0, 30]`. The array is `Copy`, so `b` is an independent copy; the vector is cloned explicitly, so `w` is independent too. Without `.clone()`, `let mut w = v;` would move `v`, and printing `v` would not compile.

### Which lines compile?

```rust
let pair = (1, true);
let p2 = pair;
println!("{pair:?}");          // line A

let named = (1, String::from("x"));
let n2 = named;
println!("{named:?}");         // line B
```

**Answer.** Line A compiles: `(i32, bool)` is `Copy`, so `pair` is still valid. Line B fails with E0382 *borrow of moved value: `named`*: a tuple containing a `String` is not `Copy`, so `let n2 = named;` moved it.

## Explain-back

- Explain why `size_of::<String>()` is the same for an empty string and a long one, and where the text actually lives.
- Explain what makes a type eligible to be `Copy`, and why `String` is not.
- Explain one situation where `.clone()` is the right fix and one where it hides a mistake.

## Review

- immediate: Classify ten types as Copy or not Copy, including tuples and arrays.
- 1d: Find and remove an unnecessary `.clone()` in a short function.
- 7d: Explain the difference between assignment of arrays and of vectors to a Go developer.
- 30d: After lesson 8, revisit `repeat_each` and decide which clones are still needed.
