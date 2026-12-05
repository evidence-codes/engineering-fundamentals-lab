---
title: Slices that overreach
kind: debug
---

Four helpers:

- `first_line(text)` — the first line, without its line ending (`\n` or `\r\n`).
- `sum_second_and_third(values)` — `values[1] + values[2]`, or 0 when there are fewer than three values.
- `preview(text, max)` — the first `max` **characters**, followed by `…` when the text was shortened.
- `page(values, page, size)` — page number `page` (from 0) of `size` items: the last page may be shorter, and a page past the end is empty.

Two do not compile. Two compile but panic for inputs the description allows.

## Hints

- Concept: a slice must borrow from data that outlives it; `v[a..b]` names elements and `&v[a..b]` borrows them; out-of-range slicing panics; string positions are bytes and must fall on character boundaries.
- Approach: fix the compile errors from their messages. Then read each panic message in the output — it states the index and the length, or the character boundary it hit — and decide what range would always be valid.
- Mechanism: `text.lines().next().unwrap_or("")`; `&values[1..3]`; compare `text.chars().count()` with `max` and cut at `text.char_indices().nth(max)`; clamp both ends with `.min(values.len())`.

## On success

You fixed slices that borrowed from a dying value, forgot to borrow at all, cut characters in half and ran past the end.

## Solution notes

1. **E0515 in `first_line`.** The slice pointed into `normalised`, a `String` created and dropped inside the function. `str::lines` already treats `\r\n` as a line ending, so slicing the input itself needs no new string at all.
2. **E0308 in `sum_second_and_third`.** `values[1..3]` is an unsized `[i32]`, not a reference; `&values[1..3]` borrows it as `&[i32]`.
3. **`preview` panicked** with *byte index … is not a char boundary* for accented text, and also compared the byte length with a character count, so `"héllo"` with `max = 5` was wrongly shortened. Counting characters and cutting at a `char_indices` position fixes both.
4. **`page` panicked** with *range end index … out of range* for a short last page and for pages past the end. Clamping the start and the end to `values.len()` always produces a valid (possibly empty) range.
