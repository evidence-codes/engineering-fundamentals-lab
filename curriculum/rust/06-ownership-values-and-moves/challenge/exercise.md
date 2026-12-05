---
title: Moving values through functions
kind: challenge
---

Implement four functions that take ownership of their inputs. None of them needs `.clone()`, and the reference solution uses none.

- `append_line(log: String, line: &str) -> String` — the log with `line` and a newline appended.
- `take_first(items: Vec<String>) -> (Option<String>, Vec<String>)` — the first item moved out, and the remaining items in their original order. An empty vector gives `(None, [])`.
- `partition_by_length(names: Vec<String>, max: usize) -> (Vec<String>, Vec<String>)` — names with at most `max` characters in the first vector, the others in the second, each in input order.
- `longer(a: String, b: String) -> String` — the longer of the two; on a tie, `a`.

## Hints

- Concept: a value passed to a function belongs to that function; to hand it back, return it. A `Vec<String>` you own can give up its elements by value.
- Approach: mark the parameter `mut` when the function changes what it owns; consume vectors with `for name in names` or `remove`, and decide which output each moved value goes into.
- Mechanism: `log.push_str(line); log.push('\n'); log`; `if items.is_empty() { return (None, items); } let first = items.remove(0);`; `if name.len() <= max { short.push(name) } else { long.push(name) }`; `if b.len() > a.len() { b } else { a }`.

## On success

You moved every value exactly once, from input to output, with no copies — the shape of ownership that the rest of the Rust track builds on.

## Solution notes

`append_line` takes the `String` by value with a `mut` parameter, modifies it in place and moves it back out. Because the caller gave up the original, no allocation is copied; chaining calls reuses the same heap buffer (growing it when needed).

`take_first` returns early with the untouched vector when it is empty, then uses `Vec::remove(0)`, which moves the element out and shifts the rest left — O(n), but it preserves order, which the contract requires. `swap_remove(0)` is O(1) but reorders the remainder; `items.into_iter()` would also work if you collected the rest into a new vector.

`partition_by_length` consumes `names` with a `for` loop; each `name` is owned inside the body and moved into exactly one output vector. `Iterator::partition` (lesson 17) expresses the same thing in one line.

`longer` moves whichever `String` it returns; the other parameter is dropped when the function ends. Indexing (`names[0]`) instead of these moves would fail with E0507, because a vector cannot lend out ownership of one element while still owning the others.
