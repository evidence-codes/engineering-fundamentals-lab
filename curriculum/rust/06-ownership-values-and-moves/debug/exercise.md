---
title: Values that moved away
kind: debug
---

Four helpers that work with owned strings:

- `count_with_separators(words)` — the total length of the words plus one separator between each pair (`["ab", "c"]` → 4).
- `first_word(words)` — the first word, or an empty string if there are none.
- `build_report(lines)` — every line followed by a newline, in one `String`.
- `merge(first, second)` — all of `first`'s items followed by all of `second`'s.

Three do not compile. One compiles and loses data. Fix them without `.clone()`: every bug here is about *where a value moves*, and each one has a fix that moves it correctly.

## Hints

- Concept: a `for` loop over a `Vec` moves it; you cannot move an element out of a vector by indexing; a `let` inside a loop body creates a new binding each iteration; assigning to a variable drops the value it held.
- Approach: for each compile error, find the line the compiler marks as "value moved here" and decide whether to read earlier, take ownership differently, or assign instead of re-declaring. For `merge`, trace which vector's contents survive.
- Mechanism: compute `words.len()` before the loop; `words.into_iter().next().unwrap_or_default()`; `report = push_line(report, line);` with `let mut report` outside the loop; in `merge`, push each item of `second` onto `first` in a loop.

## On success

You fixed four ownership bugs by moving values correctly, not by copying them.

## Solution notes

1. **`count_with_separators`** read `words.len()` after `for word in words` had moved the vector: E0382 *borrow of moved value: `words`*. Reading the count before the loop fixes it. The empty case needs `saturating_sub(1)` so zero words do not underflow.
2. **`first_word`** tried `let first = words[0];`: E0507 *cannot move out of index of `Vec<String>`*. `words.into_iter().next()` moves the first element out of the owned vector and gives `None` when it is empty; `unwrap_or_default()` turns that into `""`.
3. **`build_report`** wrote `let report = push_line(report, line);` inside the loop. The first iteration moved the outer `report` into `push_line`, and the shadowing binding was dropped at the end of the iteration, so a later iteration — and the final `report` — had nothing left: E0382 *use of moved value: `report`*, with the note *value moved here, in previous iteration of loop*. The compiler also suggests `.clone()`, which would compile but return an empty report. Assigning to the outer `mut` variable keeps the result.
4. **`merge`** compiled but did `out = second;`, which dropped `first`'s items when the old value of `out` was replaced. Moving each item of `second` into `first` keeps both.
