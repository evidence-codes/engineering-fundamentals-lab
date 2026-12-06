---
id: rust-11
title: Structs and methods
minutes: 65
prerequisites: [rust-10]
status: draft
---

## Objectives

- Define structs with named fields, tuple structs (including newtypes) and unit structs, and build them with field-init shorthand and struct update syntax.
- Write `impl` blocks with associated functions (`new`) and methods, and choose the receiver: `&self`, `&mut self` or `self`.
- Explain how ownership rules apply to fields: moving out of a struct, borrowing a field, and why struct update syntax can move.
- Derive `Debug`, `Clone`, `Copy`, `PartialEq` and `Default`, and recognise when a derived `Default` is not a valid starting state.

## Recall before reading

- From lesson 6: what happens to a `String` when you assign it to another variable?
- From lesson 9: how many `&mut` references to a value can exist at once, and why?
- From lesson 7: which types are `Copy`, and what does `.clone()` cost?

## Why this matters

A struct groups values that belong together and gives the group a name, so that functions take a `Cart` instead of five loose parameters. Methods put the operations next to the data. Rust adds one decision that TypeScript and Go leave implicit: every method states in its signature whether it **reads** the value (`&self`), **changes** it (`&mut self`) or **consumes** it (`self`). The compiler enforces that statement at every call site, so the signature is documentation you cannot get wrong — and a wrong receiver is the most common compile error when you start writing methods.

## Explanation

### Defining and building structs

```rust
#[derive(Debug, Clone, PartialEq)]
pub struct User {
    pub name: String,
    pub email: String,
    pub active: bool,
}

let name = String::from("Ada");
let ada = User { name, email: "ada@example.test".to_string(), active: true };  // `name` is field-init shorthand
let grace = User { name: "Grace".to_string(), ..ada.clone() };                // struct update syntax
```

Every field must be given a value. `..other` fills the remaining fields from `other` **by moving or copying them**: `User { name: …, ..ada }` would move `ada.email` into the new value, and `ada` could not be used as a whole afterwards. That is why the example clones.

Two more shapes:

```rust
pub struct Cents(pub u64);   // tuple struct; with one field, a "newtype"
pub struct Marker;           // unit struct: no data, used for types that only carry behaviour
```

A newtype costs nothing at runtime, but `Cents` and `u64` are different types: you cannot pass a quantity where a price is expected, and you can give `Cents` its own methods.

### `impl` blocks: associated functions and methods

```rust
impl User {
    pub fn new(name: &str, email: &str) -> Self {          // associated function: no receiver
        Self { name: name.to_string(), email: email.to_string(), active: true }
    }

    pub fn domain(&self) -> &str {                          // reads
        self.email.split('@').nth(1).unwrap_or("")
    }

    pub fn deactivate(&mut self) {                          // changes
        self.active = false;
    }

    pub fn into_email(self) -> String {                     // consumes
        self.email
    }
}

let mut user = User::new("Ada", "ada@example.test");
user.deactivate();                 // Rust borrows `&mut user` for the call
let email = user.into_email();     // `user` is moved; using it again is E0382
```

`Self` is the type of the `impl` block. `new` is a convention, not a keyword. Method calls borrow automatically: `user.domain()` is `User::domain(&user)`.

### Choosing the receiver

| Receiver | Meaning | Caller needs | Caller afterwards |
|---|---|---|---|
| `&self` | read only | any binding | still owns the value |
| `&mut self` | may change fields | a `mut` binding, no other borrows active | still owns the value |
| `self` | takes ownership | the value (moved, or copied if `Copy`) | cannot use it (unless `Copy`) |

Use the weakest receiver that works. `self` is right when the method ends the value's life or transforms it into something else — `checkout(self) -> Receipt`, `into_email(self)`, builder methods that return `Self`. For small `Copy` types such as `Cents`, `self` costs nothing and is idiomatic.

Assigning to a field inside a `&self` method is E0594, *cannot assign to `self.x`, which is behind a `&` reference*. Calling a `self` method from a `&self` method is E0507, *cannot move out of `*self` which is behind a shared reference*.

### Derives and `Default`

`#[derive(Debug, Clone, PartialEq)]` generates the obvious implementations field by field. `Copy` is allowed only if every field is `Copy` (so not for a struct with a `String`). `Default` sets each field to its type's default: 0, `false`, empty `String` and `Vec`. That is often right — and sometimes wrong: a running minimum that starts at 0 is a bug. When the derived default is not a valid starting state, write `impl Default` yourself, usually by calling `new`.

### Fields and borrowing

You can borrow one field mutably while borrowing another immutably, because the compiler tracks fields separately inside a single function: `let name = &user.name; user.active = false;` compiles. Through a method call it cannot see which fields are used, so `let name = &user.name; user.deactivate();` followed by a use of `name` does not compile — the method borrows the whole `user`.

Privacy: fields are private to the module that defines the struct unless marked `pub`. Lesson 18 uses this to protect invariants; within one file, as in these exercises, everything is visible.

## Worked example

**Task.** A rate counter that allows `limit` events per window, with a way to start a new window.

```rust
#[derive(Debug)]
pub struct RateCounter {
    limit: u32,
    used: u32,
}

impl RateCounter {
    pub fn new(limit: u32) -> Self {
        Self { limit, used: 0 }
    }

    /// Records one event if the limit allows it.
    pub fn try_hit(&mut self) -> bool {
        if self.used >= self.limit {
            return false;
        }
        self.used += 1;
        true
    }

    pub fn remaining(&self) -> u32 {
        self.limit - self.used
    }

    /// A fresh counter with the same limit; the old one is used up.
    pub fn next_window(self) -> Self {
        Self { used: 0, ..self }
    }
}
```

**Reasoning.**

- `try_hit` changes `used`, so it takes `&mut self`; `remaining` only reads.
- `next_window` consumes the old counter and returns a new one, which makes "keep using the old window" impossible. `..self` moves the remaining fields (here only the `Copy` field `limit`).
- There is no derived `Default`: a counter with limit 0 would reject every event, so a default would be a trap.

## Guided practice

1. In the challenge, decide the receiver for each method before writing its body, and check it against the starter's signatures.
2. Write `Cart::add`. Why does `iter_mut().find(...)` let you change the matching line, while `iter().find(...)` does not?
3. Write `checkout`. What would go wrong if you computed `self.total()` after `self.items.into_iter()`?

## Common mistakes

- **`&self` on a method that changes fields** (E0594). Use `&mut self`.
- **`self` on a method that only reads.** The caller loses the value; inside other methods it causes E0507.
- **Struct update syntax that moves.** `..other` moves non-`Copy` fields out of `other`.
- **Trusting a derived `Default`.** Zero is not a correct starting minimum, limit or divisor.
- **Changing a clone.** `let mut copy = self.field.clone(); copy.change();` leaves `self.field` untouched.
- **Making everything `Copy`.** A struct with a `String` cannot be `Copy`, and a large struct should not be copied implicitly anyway.

## Cross-language connection

Go also attaches methods to struct types, and Go's pointer receiver `func (s *Stats) Record(v int)` corresponds to `&mut self` while a value receiver `func (s Stats) Summary()` works on a copy (Go lesson 16). But Go's value receiver *copies*, whereas Rust's `self` *moves* (unless the type is `Copy`) and `&self` borrows without copying. Go has no equivalent of a consuming method. TypeScript classes have no receiver choice at all: every method can read and change `this` (unless fields are `readonly`), and nothing prevents using an object after a method meant to finish it.

## Trace before running

### Does this compile?

```rust
#[derive(Debug)]
struct Point { x: i32, y: i32 }

impl Point {
    fn shift(&mut self, dx: i32) { self.x += dx; }
}

let p = Point { x: 1, y: 2 };
p.shift(3);
println!("{p:?}");
```

**Answer.** No. `shift` takes `&mut self`, which needs a mutable binding: error E0596, *cannot borrow `p` as mutable, as it is not declared as mutable*. With `let mut p`, it prints `Point { x: 4, y: 2 }`.

### What happens here?

```rust
#[derive(Debug)]
struct Draft { title: String, body: String }

let first = Draft { title: "A".to_string(), body: "text".to_string() };
let second = Draft { title: "B".to_string(), ..first };
println!("{}", first.title);
println!("{}", first.body);
```

**Answer.** The first `println!` compiles and prints `A`: struct update syntax moved only `body` out of `first`, and `first.title` is still owned by `first`. The second is error E0382, *borrow of moved value: `first.body`*. Rust tracks moves per field.

## Explain-back

- Explain the three receivers and give one method from the challenge that needs each.
- Explain why `Stats::default()` derived automatically was a bug, and how to keep `new` and `default` consistent.
- Explain what a newtype is and what mistake `Cents(u64)` prevents.

## Review

- immediate: Write a struct with `new`, a `&self` getter, a `&mut self` update and a consuming `into_…` method.
- 1d: Predict which fields can still be used after `let b = S { x: 1, ..a };` for a struct with `String` and `u32` fields.
- 7d: Compare Go's pointer and value receivers with Rust's `&mut self` and `self`.
- 30d: Find a type in your code whose "finished" state could be made unrepresentable by a consuming method.
