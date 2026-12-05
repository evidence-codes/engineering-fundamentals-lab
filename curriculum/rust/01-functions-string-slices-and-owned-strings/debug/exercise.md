---
title: Three string errors
kind: debug
---

`full_name` should join two names with a space, `unit_label` should return `"item"` for a count of 1 and `"items"` otherwise, and `summary` should produce text such as `"3 items for Ada Lovelace"`.

The file has three compile errors, all about strings. Fix them **one at a time**:

1. Run and read only the first error: its code, its span, its labels and its `help:` line.
2. Write down, in your own words, what the compiler says is wrong — in terms of `&str` versus `String` where relevant.
3. Make the smallest change that fixes it, then run again.

Do not change the function signatures.

## Hints

- Concept: a string literal is a borrowed `&str`, but two of these functions promise to return an owned `String`.
- Approach: for each error, identify the type the compiler expected, the type it found, and which side of that mismatch you are allowed to change.
- Mechanism: `E0369` on `+` means the left operand must be an owned `String`; `E0308` "expected `String`, found `&str`" is fixed with `.to_string()`; and every formatting macro ends in `!`.

## On success

You read each diagnostic as a precise statement about ownership and types, rather than guessing — the most important Rust habit of all.

## Solution notes

- `first + " " + last` failed because `+` needs an owned `String` on the left (`String + &str` reuses the left buffer). `format!("{first} {last}")` is the clearest fix; `first.to_string() + " " + last` also works.
- `if count == 1 { "item" } else { "items" }` produced a `&str` where the signature promises a `String`. Adding `.to_string()` to both arms fixes it. An alternative is to change the return type to `&'static str`, which avoids allocating — but the exercise fixes the signature, and in your own code that choice depends on whether callers need to own the result.
- `format(...)` without `!` is a call to a function that does not exist in scope; `format!` is the macro.

Notice that each fix is a statement about ownership: who creates the text, and who owns it afterwards.
