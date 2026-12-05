---
title: Copies on purpose
kind: challenge
---

Implement:

- `stack_sizes() -> [usize; 3]` — the sizes in bytes of `i32`, `String` and `[u8; 16]`, in that order, computed with `std::mem::size_of` (not typed as numbers).
- `scale_points(points: [(i32, i32); 3], factor: i32) -> [(i32, i32); 3]` — each point's coordinates multiplied by `factor`. The caller's array must remain usable and unchanged.
- `repeat_each(words: &[String], times: usize) -> Vec<String>` — each word `times` times in a row: `["a", "b"]`, 2 → `["a", "a", "b", "b"]`.
- `edit_with_backup(doc: String, find: &str, replace: &str) -> (String, String)` — the original document and a version with every `find` replaced by `replace`. Do not use `.clone()` here: something else already creates the second `String`.

## Hints

- Concept: arrays and tuples of `Copy` values are themselves `Copy`; a `&[String]` lets you read strings you do not own, so new owned strings need `.clone()`; some methods already return a new `String`.
- Approach: in `scale_points`, take the array by value (it is copied in), change your copy and return it. In `repeat_each`, push a clone for each repetition. In `edit_with_backup`, compute the edited version first, then return both.
- Mechanism: `std::mem::size_of::<String>()`; `for point in points.iter_mut() { point.0 *= factor; point.1 *= factor; }` with `mut points`; `for word in words { for _ in 0..times { out.push(word.clone()); } }`; `let edited = doc.replace(find, replace); (doc, edited)`.

## On success

You chose between copying, cloning and moving on purpose, and you avoided a clone that would only have cost an extra allocation.

## Solution notes

`stack_sizes` returns `[4, 24, 16]` on the 64-bit runner: a `String` is a pointer, a length and a capacity whatever its contents, and an array's size is its element size times its length.

`scale_points` takes `mut points` by value. Because `[(i32, i32); 3]` is `Copy`, the caller passes a copy and keeps the original — the hidden test uses the original after the call, which compiles only because of that. `repeat_each` clones each borrowed string once per repetition; a clone is unavoidable there, because the output `Vec<String>` owns new strings while the input still owns the originals. `Vec::with_capacity(words.len() * times)` avoids repeated growth.

`edit_with_backup` needs no clone: `str::replace` builds a new `String`, so `doc` can be moved out unchanged. Returning `doc.clone()` as the backup would allocate and copy the document an extra time; the hidden test detects it by checking that the backup's heap pointer (`as_ptr()`) is the one the caller passed in — a moved `String` keeps its heap buffer, a clone gets a new one.
