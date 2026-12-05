---
id: rust-10
title: Slices and string slices
minutes: 60
prerequisites: [rust-09]
status: draft
---

## Objectives

- Create slices of arrays, vectors and strings with range syntax (`&v[1..3]`, `&s[..n]`, `&v[i..]`) and explain what a slice is in memory.
- Predict when slicing panics — an index past the end, or a string index inside a multi-byte character — and use `get`, `char_indices` and `split_at` to avoid it.
- Return slices that borrow from a parameter, and use `windows`, `chunks`, `split_once` and `find` to produce them without copying.
- Write functions that take `&[T]` and `&str` so they accept arrays, vectors, string literals and `String`s alike.

## Recall before reading

- From lesson 1: what is the difference between `String` and `&str`?
- From lesson 8: why can a function return part of its `&str` argument but not a reference to a string it created?
- From lesson 3: how many bytes does `'é'` take in UTF-8? And `'a'`?

## Why this matters

Slices are how Rust programs look at part of something without copying it: a page of results, the header of a message, the key in `key=value`. They are the most common borrowed type you will write in function signatures. They are also where Rust is strict in ways other languages are not: slicing out of bounds panics instead of returning a shorter result, and slicing a string by byte position panics if the position falls inside a character. Knowing exactly what a slice is — a pointer and a length into data someone else owns — explains both its power and its rules.

## Explanation

### What a slice is

```rust
let scores = vec![10, 20, 30, 40, 50];
let middle: &[i32] = &scores[1..4];   // [20, 30, 40]
```

A slice `&[T]` is a **pointer to the first element and a length**: two machine words, whatever the slice's size. It borrows from the vector, so the vector cannot be changed or dropped while the slice is in use (lessons 8 and 9). Indexing `scores[1..4]` names the elements — a value of type `[i32]` with no size known at compile time — and the `&` borrows them; writing `let part: &[i32] = scores[1..4];` without the `&` is E0308 *mismatched types*.

Ranges: `a..b` (from `a` up to but not including `b`), `a..`, `..b`, `..` (everything) and `a..=b` (inclusive).

### Out of bounds panics; `get` does not

```rust
&scores[3..9]          // panics: range end index 9 out of range for slice of length 5
scores.get(3..9)       // None
scores.get(3..5)       // Some(&[40, 50])
```

Indexing with a range is checked at run time and panics on a bad range. When the range comes from input — a page number, a user-supplied offset — compute a valid range (with `min`) or use `get` and handle `None`.

### String slices are byte ranges

```rust
let s = "héllo";        // 'é' is two bytes: s.len() == 6
&s[0..1]                // "h"
&s[0..2]                // panics: byte index 2 is not a char boundary
&s[0..3]                // "hé"
```

A `&str` is a slice of UTF-8 bytes, and string slicing uses **byte** positions. A position inside a multi-byte character would produce invalid UTF-8, so it panics. To cut after `n` *characters*, find the byte position of the `n`-th character:

```rust
fn first_chars(s: &str, n: usize) -> &str {
    match s.char_indices().nth(n) {
        Some((byte_index, _)) => &s[..byte_index],
        None => s,                       // fewer than n characters: the whole string
    }
}
```

`char_indices` yields `(byte_position, char)` pairs, so its positions are always on character boundaries. Methods such as `find`, `split_once` and `split_at` (when given positions from `find`) also return or use boundaries, so their results can be sliced safely. `s.len()` counts bytes; `s.chars().count()` counts characters.

### Borrowed views without copying

```rust
fn header(line: &str) -> Option<(&str, &str)> {
    let (key, value) = line.split_once(':')?;
    Some((key.trim(), value.trim()))        // both point into line
}

for pair in readings.windows(2) { /* &[a, b] — overlapping views */ }
for page in items.chunks(10) { /* &[T] of up to 10 — the last may be shorter */ }
```

None of these allocate. Each returned slice borrows from the input, so the signature `(&str) -> Option<(&str, &str)>` means "the results live as long as the line".

### Returning slices of something you created

```rust
fn first_line(text: &str) -> &str {
    let normalised = text.replace("\r\n", "\n");   // a new String owned by this function
    normalised.split('\n').next().unwrap_or("")      // E0515: returns a value referencing `normalised`
}
```

The slice would point into `normalised`, which is dropped when the function returns. Either slice the input itself (`text.lines()` already strips `\r\n`) or return an owned `String`.

## Worked example

**Task.** Split a log into pages of `size` lines and return a requested page, plus whether more pages follow.

```rust
fn log_page(lines: &[String], page: usize, size: usize) -> (&[String], bool) {
    if size == 0 {
        return (&[], false);
    }
    let start = page.saturating_mul(size).min(lines.len());
    let end = start.saturating_add(size).min(lines.len());
    (&lines[start..end], end < lines.len())
}
```

**Reasoning.**

- Both bounds are clamped to `lines.len()`, so the range is always valid: a request past the end returns an empty slice instead of panicking.
- `saturating_mul` and `saturating_add` prevent overflow for absurd page numbers from user input.
- The returned slice borrows from `lines`; no `String` is cloned, however large the page.
- `&[]` is an empty slice literal; its lifetime is the whole program, so it can be returned from any function.

## Guided practice

1. In the challenge, write `middle`. What should it return for a slice of two elements, and why is `&values[1..values.len() - 1]` unsafe there?
2. Write `truncate_chars` with `char_indices`. Test it in your head on `"héllo"` with 2 and with 10.
3. Write `moving_sums` with `windows`. What does `windows(0)` do? Read its documentation before you decide.

## Common mistakes

- **Slicing with a range that may be out of bounds.** Clamp it, or use `get`.
- **Using byte positions as character counts.** `len()` is bytes; slice at `char_indices` positions.
- **Forgetting the `&`.** `values[1..3]` is an unsized `[i32]`; `&values[1..3]` is the slice.
- **Returning a slice of a value created in the function.** E0515; slice the input or return an owned value.
- **`&String` and `&Vec<T>` parameters.** Take `&str` and `&[T]` (lesson 8).

## Cross-language connection

Go's slices look similar — `values[1:3]` — but they are different things: a Go slice has a capacity, can be appended to, and shares (and can overwrite) the backing array of the slice it came from, with no compile-time rule about who may change it (Go lesson 12). Out-of-range indexes panic in Go as well; slicing a Go string in the middle of a character does **not** panic — it produces invalid UTF-8 silently. TypeScript's `array.slice(1, 3)` and `string.slice(0, 2)` copy, never panic (out-of-range ends are clamped), and count strings in UTF-16 code units, so they can split a surrogate pair instead.

## Trace before running

### What does each line produce?

```rust
let v = [1, 2, 3, 4, 5];
let a = &v[1..=3];
let b = &v[3..];
let c = v.get(4..6);
let d = &v[5..];
```

**Answer.** `a` is `[2, 3, 4]` (inclusive range), `b` is `[4, 5]`, `c` is `None` (6 is past the end), and `d` is an empty slice `[]` — a start equal to the length is valid and gives nothing. Only a start or end **greater** than the length panics.

### What does this print, or where does it panic?

```rust
let s = "naïve café";
let i = s.find('v').unwrap();
println!("{} {} {}", i, &s[..i], s.len());
println!("{}", &s[..3]);
```

**Answer.** The first line prints `4 naï 12` — `ï` and `é` take two bytes each, so `v` starts at byte 4 and the string is 12 bytes long. The second line panics: byte 3 falls inside `ï` (bytes 2 and 3), so `&s[..3]` would cut the character in half — *byte index 3 is not a char boundary*.

## Explain-back

- Explain what a `&[T]` contains at run time and why it can describe any part of a vector or array without copying.
- Explain why `&s[..n]` can panic for a string but `s.char_indices().nth(n)` gives a safe position.
- Explain how to return "page 3" of a slice for any page number without panicking.

## Review

- immediate: Write `first_chars(s, n)` from memory and test it on a word with an accent.
- 1d: Predict five slicing expressions, including two that panic.
- 7d: Explain to a Go developer two differences between a Rust slice and a Go slice.
- 30d: Search your Rust code for `&s[..` and check that every index is a character boundary.
