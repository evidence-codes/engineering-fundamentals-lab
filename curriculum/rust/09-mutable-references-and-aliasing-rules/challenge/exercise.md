---
title: Changing things in place
kind: challenge
---

Implement, changing the caller's data through mutable references:

- `normalise_in_place(words: &mut Vec<String>)` — trims and lower-cases every word in place, then removes the empty ones, keeping order.
- `add_bonus(scores: &mut [u32], bonus: u32, cap: u32)` — adds `bonus` to every score, never exceeding `cap` (scores already above `cap` are lowered to `cap`) and never overflowing.
- `take_log(log: &mut String) -> String` — returns the log's contents and leaves the caller's log empty, **without copying the text**.
- `move_matching(from: &mut Vec<String>, to: &mut Vec<String>, prefix: &str)` — moves every string that starts with `prefix` from `from` to the end of `to`; both keep their order. No string is cloned.

## Hints

- Concept: a `&mut` reference changes the caller's value; while you iterate a collection, you cannot change its length; `std::mem::take` moves a value out and leaves an empty one behind.
- Approach: in `normalise_in_place`, first change each word with `iter_mut`, then remove empty words in a second step. In `move_matching`, take the whole `from` vector out first, so you own its strings and `from` is free to receive the ones you keep.
- Mechanism: `*word = word.trim().to_lowercase();`; `words.retain(|word| !word.is_empty());`; `(*score).saturating_add(bonus).min(cap)`; `std::mem::take(log)`; `for item in std::mem::take(from) { if item.starts_with(prefix) { to.push(item) } else { from.push(item) } }`.

## On success

You changed your callers' data in place, in two phases where the rules require it, and moved values out from behind references without copying them.

## Solution notes

`normalise_in_place` works in two phases because removing elements while iterating would be E0502. `retain` keeps elements for which the closure returns `true`, in order, without reallocating. `add_bonus` uses `saturating_add` so a score near `u32::MAX` does not overflow — a debug build would panic, a release build would wrap — and `min(cap)` both caps the sum and lowers scores that were already too high.

`take_log` returns `std::mem::take(log)`, which swaps an empty `String` into the caller's variable and hands back the original — same heap buffer, no copy (the hidden test checks the pointer). `log.clone()` followed by `log.clear()` would copy the text and keep the old allocation in the caller's log.

`move_matching` takes `from`'s contents with `mem::take`, so the loop iterates an owned `Vec<String>` and moves each string into exactly one destination. Because `from` and `to` are both `&mut`, the compiler guarantees they are different vectors — no runtime check for aliasing is needed.
