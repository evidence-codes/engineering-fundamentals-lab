---
title: Methods that promise one thing and do another
kind: debug
---

`Stats` keeps running statistics (count, total, minimum and maximum); `Recorder` keeps every value as well.

- `Stats::new()` and `Stats::default()` both start empty.
- `record(value)` adds a value.
- `range()` gives `(min, max)`, or `None` before any value.
- `summary()` gives `"n=3 min=1 max=9 mean=4.33"`, and `report()` prefixes it with `[stats] `. Neither may use up the statistics.
- `Recorder::push(value)` records a value in the recorder's own `stats` and appends it to `history`.

The code does not compile. Once it does, two more bugs remain.

## Hints

- Concept: the receiver of a method — `&self`, `&mut self` or `self` — decides whether it may change the value and whether the caller keeps it. A derived `Default` sets every number to 0, which is not always a correct starting state. A clone is a separate value.
- Approach: read each compile error and decide which receiver the method needs. Then compare the starting `min` and `max` with the first value recorded, and ask which `Stats` value `Recorder::push` actually changes.
- Mechanism: `pub fn record(&mut self, value: i64)`; `pub fn summary(&self) -> String`; `Self { count: 0, total: 0, min: i64::MAX, max: i64::MIN }` in `new`, plus `impl Default for Stats { fn default() -> Self { Self::new() } }` instead of the derive; `self.stats.record(value)`.

## On success

Every method's signature now tells the truth about what it does to its value.

## Solution notes

1. **`record(&self)`** assigned to fields through a shared reference: E0594, *cannot assign to `self.count`, which is behind a `&` reference* (once per field). A method that changes the value needs `&mut self`.
2. **`summary(self)`** consumed the statistics. Inside `report(&self)`, calling it is E0507, *cannot move out of `*self` which is behind a shared reference*. The hidden tests also report E0382, *borrow of moved value: `stats`*, because they use `stats` after calling `summary()`. Formatting only reads, so `&self` is the right receiver.
3. **`#[derive(Default)]`** started `min` and `max` at 0. With only positive values, the minimum stayed 0; with only negative values, the maximum stayed 0. Starting at `i64::MAX` and `i64::MIN` makes the first value replace both. A hand-written `Default` that calls `new` keeps the two constructors consistent, and `Recorder`'s derived `Default` uses it.
4. **`Recorder::push`** recorded into `self.stats.clone()`, a separate `Stats` that was dropped at the end of the method, so the recorder's statistics never changed. Calling `self.stats.record(value)` changes the field through `&mut self`. A clone like this often appears when a borrow error is "fixed" by copying.
