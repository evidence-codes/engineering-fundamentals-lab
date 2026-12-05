---
title: Reading without taking
kind: challenge
---

Implement these functions so that they **borrow** their inputs. The hidden tests use every input again after the call, which only compiles when nothing was moved.

- `longest_word(text: &str) -> &str` — the longest whitespace-separated word; on a tie, the first; `""` when there are none. The result must be a slice of `text`.
- `count_with_prefix(words: &[String], prefix: &str) -> usize` — how many words start with `prefix`.
- `first_error(lines: &[String]) -> Option<&str>` — for the first line that starts with `ERROR:`, the rest of that line with surrounding whitespace trimmed; `None` if there is no such line. The result must borrow from `lines`, not allocate.
- `initials(names: &[&str]) -> String` — the upper-cased first character of each non-empty name: `["ada", "", "grace hopper"]` → `"AG"`.

## Hints

- Concept: a reference lends a value without moving it, and a function can return a slice that borrows from its parameter — never one that borrows from its own local values.
- Approach: iterate with `for word in text.split_whitespace()` and keep the best `&str` seen so far; for `first_error`, find the line, then strip its prefix and trim, all without `to_string()`.
- Mechanism: `words.iter().filter(|word| word.starts_with(prefix)).count()`; `line.strip_prefix("ERROR:")` returns `Option<&str>`; `.map(str::trim)`; `name.chars().next()` and `char::to_uppercase`, which yields an iterator you can `extend` a `String` with.

## On success

You wrote four functions that read their inputs without moving, cloning or copying them, and two of them return borrowed views into the caller's data.

## Solution notes

`longest_word` keeps a `&str` pointing into `text` and returns it; the signature `(&str) -> &str` tells callers that the result lives as long as their text. Comparing with `>` rather than `>=` keeps the first of equal-length words.

`first_error` uses `iter().find_map(...)` with `strip_prefix`, which returns the remainder as a `&str` borrowed from the line, and `trim`, which borrows again. The hidden test checks that the returned slice points inside the original line's buffer, so allocating with `to_string()` and returning a reference to that new string would not compile (it would point to a temporary dropped inside the closure), and returning a `String` would not match the signature.

`initials` must build a new `String` — it combines characters from several inputs — so it owns its result. `to_uppercase()` on a `char` returns an iterator because some characters upper-case to several (`'ß'` → `"SS"`), which is why the solution extends the string instead of pushing a single `char`.
