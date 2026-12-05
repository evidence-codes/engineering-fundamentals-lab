---
title: Name utilities
kind: challenge
---

Implement three functions. Choose your implementation carefully: one of them must not allocate a new string at all.

- `first_word(text: &str) -> &str` — the first whitespace-separated word, as a view into `text`; `""` if there is none. `first_word("  hello world")` → `"hello"`.
- `initials(full_name: &str) -> String` — the upper-case first letter of each word followed by a dot: `"ada king lovelace"` → `"A.K.L."`. Extra whitespace between words is ignored; an empty or blank name gives `""`.
- `display_name(first: &str, last: &str) -> String` — `"Last, First"` with both parts trimmed: `display_name(" Ada ", "Lovelace")` → `"Lovelace, Ada"`. If `first` is blank, return just the trimmed last name.

The signatures are part of the contract and are already in the starter: keep them.

## Hints

- Concept: a function that returns *part of its input* can return a borrowed `&str`; a function that *creates* text must return an owned `String`.
- Approach: for `initials`, loop over the words, take each word's first character, upper-case it, and append it and a dot to a growing `String`.
- Mechanism: `split_whitespace()` skips repeated spaces; `chars().next()` gives an `Option<char>`; `push` appends a `char` and `push_str` appends a `&str`. A `char`'s `to_uppercase()` yields characters you can `extend` a `String` with.
- If you see `E0106 missing lifetime specifier`, check whether you are trying to return a reference to something created inside the function.

## On success

You chose borrowed and owned strings by asking who owns the result, and used the compiler's diagnostics to confirm the choice.

## Solution notes

`first_word` returns `text.split_whitespace().next().unwrap_or("")`. The iterator yields `&str` slices of the original text, so the result borrows from the input with no allocation, and the elided lifetime ties the result's validity to `text` — the compiler will not let a caller use the word after the original string is gone.

`initials` must create new text, so it builds a `String`. Upper-casing uses `char::to_uppercase`, which returns an iterator because some characters upper-case to more than one character (`'ß'` becomes `"SS"`); `extend` handles that correctly where `to_ascii_uppercase` would be wrong for non-ASCII names.

`display_name` uses `format!` for the common case and `to_string()` for the single-name case.

**Alternatives.** `initials` could be written as an iterator chain (`filter_map` + `flat_map` + `collect`), which lesson 17 covers; the loop is clearer at this stage. Taking `impl AsRef<str>` instead of `&str` would accept even more argument types, but `&str` already accepts both literals and `&String`, which is what nearly every caller needs.
