---
title: Views into data you do not own
kind: challenge
---

Implement these without panicking on any input, and without copying data: each result except `moving_sums` must be a slice of the input.

- `middle(values: &[i32]) -> &[i32]` — everything except the first and last element; an empty slice when there are fewer than three values.
- `truncate_chars(text: &str, max_chars: usize) -> &str` — the first `max_chars` **characters** (not bytes) of `text`, or all of it if it is shorter.
- `header(line: &str) -> Option<(&str, &str)>` — for `"Key: value"`, the key and the value with surrounding whitespace trimmed; `None` when there is no `:` or the key is empty.
- `moving_sums(values: &[i32], width: usize) -> Vec<i32>` — the sum of each run of `width` consecutive values: `[1, 2, 3, 4]`, 2 → `[3, 5, 7]`. A `width` of 0, or wider than the input, gives an empty vector.

## Hints

- Concept: a slice is a borrowed view given by a range; ranges are checked at run time, and string ranges must start and end on character boundaries.
- Approach: check lengths before slicing in `middle`; find the byte position of the `max_chars`-th character in `truncate_chars`; split once at the colon in `header`; use overlapping windows in `moving_sums`, after ruling out a zero width.
- Mechanism: `&values[1..values.len() - 1]`; `text.char_indices().nth(max_chars).map_or(text, |(i, _)| &text[..i])`; `line.split_once(':')?` then `trim()`; `values.windows(width).map(|w| w.iter().sum()).collect()`.

## On success

You wrote functions that hand back borrowed views of their inputs, safe for every length and every character.

## Solution notes

`middle` checks `len() < 3` first, so `values.len() - 1` cannot underflow and the range is always valid. `truncate_chars` finds the byte index of the first character it must drop with `char_indices().nth(max_chars)`; if there is no such character, the whole string fits. Slicing at a byte count instead would panic for `"héllo"` and silently split nothing for ASCII, which is why the hidden tests use accented and non-Latin text.

`header` uses `split_once(':')` so a value containing further colons (`"Time: 12:30"`) stays whole, and `?` returns `None` early when there is no colon. Both returned slices point into `line` — the hidden test checks their addresses.

`moving_sums` returns early for `width == 0`, because `slice::windows(0)` panics. For a width larger than the input, `windows` yields nothing, which gives the required empty vector without a special case.
