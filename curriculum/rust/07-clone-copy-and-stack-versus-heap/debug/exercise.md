---
title: Copies that took the change
kind: debug
---

Four helpers:

- `promote(label)` — returns the label unchanged and a copy with its priority raised by one.
- `greet_all(name, prefixes)` — one greeting per prefix, all for the same name: `"Hi, Ada!"`, `"Hello, Ada!"`.
- `add_tag(tags, tag)` — the tags with `tag` added at the end.
- `clamp_all(readings, max)` — the readings with every value above `max` lowered to `max`.

Two do not compile, and fixing the first reveals another error. The other two compile without warnings and return their input unchanged. Decide in each case whether you need a real duplicate (`.clone()`) or whether the change should go to the value you already own.

## Hints

- Concept: a type that owns heap data cannot be `Copy`; a function taking ownership inside a loop needs a fresh owned value each time; a clone or a `Copy` duplicate is a separate value, so changing it leaves the original as it was.
- Approach: fix E0204 by deriving only what the type can support, then read the next error. For the two silent bugs, write down which variable each line changes and which one is returned.
- Mechanism: `#[derive(Debug, Clone, PartialEq)]` and `let mut raised = label.clone();`; `greeting(prefix, name.clone())`; in `add_tag`, `mut tags` and `tags.push(...)` with no clone; in `clamp_all`, return `clamped`.

## On success

You used `.clone()` exactly where two owners were needed and removed it where it only redirected a change.

## Solution notes

1. **E0204** — `Label` holds a `String`, so it cannot be `Copy`: copying its bits would duplicate the heap pointer. Deriving only `Clone` fixes the type.
2. With `Copy` gone, **`promote`** fails with E0382: `let mut raised = label;` now *moves* `label`, and the function then returns it. `promote` really does need two independent labels, so `label.clone()` is the right fix.
3. **`greet_all`** moved `name` into `greeting` on the first iteration (E0382, *value moved here, in previous iteration of loop*). Each greeting needs the name, and `greeting` takes ownership, so `name.clone()` is correct; changing `greeting` to take `&str` (lesson 8) would remove the clones entirely.
4. **`add_tag`** pushed onto a clone and returned the original. The function owns `tags`, so it can push directly — the clone was not only wasteful, it received the change.
5. **`clamp_all`** relied on `let mut clamped = readings;` being a move, as it would be for a `Vec`. `[i32; 4]` is `Copy`, so `clamped` was an independent copy; the function changed it and returned `readings`. Return `clamped` — or take `mut readings` and change it directly.
