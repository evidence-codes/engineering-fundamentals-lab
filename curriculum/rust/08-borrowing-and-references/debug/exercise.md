---
title: References that would dangle
kind: debug
---

Three helpers:

- `shout(text)` — the text trimmed and upper-cased.
- `first_and_total(words)` — the first word (or `""` when there are none) and the total length of all the words.
- `shortest_trimmed(names)` — the shortest name after trimming surrounding whitespace (`""` when there are none).

The borrow checker rejects all three. Once they compile, one still panics on an input the description allows. Fix them without `.clone()`: each error says which value would be gone while a reference to it still exists.

## Hints

- Concept: a reference must never outlive the value it points to — not after the function that owns the value returns, not across a move, and not past the end of the loop iteration that created it.
- Approach: for each error, find the value the compiler names and ask where it is dropped or moved; then either return an owned value, change a helper to borrow, or borrow from data that already lives long enough.
- Mechanism: `shout` returns `String`; `count_all(words: &[String])` and call it with `&words`; `words.first()` instead of `&words[0]`; `let trimmed = name.trim();` borrows from `name`.

## On success

You fixed three borrow-checker errors by changing who owns what and for how long — not by copying.

## Solution notes

1. **E0515 in `shout`.** `loud` is a new `String` owned by the function and dropped when it returns, so `&loud` would dangle. The function creates new text, so it must return it: `-> String`.
2. **E0505 in `first_and_total`.** `first` borrowed into `words`, then `count_all(words)` moved the vector while `first` was still needed. `count_all` only reads, so it should borrow: `fn count_all(words: &[String])`. The second bug was hiding behind the first: `&words[0]` panics with *index out of bounds* for an empty vector. `words.first()` returns `Option<&String>`, and `map_or("", …)` turns `None` into `""`.
3. **E0597 in `shortest_trimmed`.** `trimmed` was an owned `String` created inside the loop and dropped at the end of each iteration, but `best` kept a reference to it. `name.trim()` already returns a `&str` borrowed from `name`, which lives as long as `names` — no allocation needed.
