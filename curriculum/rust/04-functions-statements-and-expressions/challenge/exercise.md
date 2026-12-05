---
title: Order pricing as expressions
kind: challenge
---

Implement four functions, each with an expression as its final value.

- `round_cents(value: f64) -> f64` — rounds to 2 decimal places (half away from zero), e.g. `12.345 → 12.35`.
- `discounted_price(price: f64, percent: f64) -> Option<f64>` — `price` reduced by `percent` per cent, rounded to cents. `None` if `price` is negative or `percent` is outside `0.0..=100.0`.
- `shipping_cost(weight_kg: f64, express: bool) -> f64` — `4.0` up to 1 kg, `8.0` up to 5 kg, beyond that `8.0` plus `1.5` per started kilogram above 5 (so 6.2 kg costs `8.0 + 2 × 1.5 = 11.0`). Express doubles the cost.
- `order_total(prices: &[f64], percent: f64, weight_kg: f64, express: bool) -> Option<f64>` — the sum of the prices, discounted, plus shipping, rounded to cents. `None` if the discount is invalid.

## Hints

- Concept: in Rust, a block's last expression is its value, and `if` is an expression — so a function can compute its result without temporary mutable variables.
- Approach: implement in order — `round_cents`, `discounted_price` (guard clause, then the result), `shipping_cost` (one `if` expression for the base, one for express), then `order_total` composing them.
- Mechanism: `(value * 100.0).round() / 100.0` rounds to cents; `(0.0..=100.0).contains(&percent)` checks the range; `(weight_kg - 5.0).ceil()` counts started kilograms; `prices.iter().sum::<f64>()` adds a slice.
- Mechanism: inside a function returning `Option`, `let discounted = discounted_price(subtotal, percent)?;` returns `None` early when the discount is invalid.

## On success

You wrote functions whose results are expressions and whose early exits are explicit — the shape of idiomatic Rust.

## Solution notes

`round_cents` relies on `f64::round`, which rounds half away from zero; `12.345 * 100.0` is `1234.5` in binary floating point, so the result is `12.35`. (Values whose decimal representation is not exact in binary can round differently — real money code uses integer cents or a decimal type.)

`discounted_price` guards with `return None` and ends with `Some(...)`. `shipping_cost` computes `base` with a single `if`/`else if`/`else` expression, so `base` needs no `mut`, and returns another `if` expression. `order_total` uses `?` to propagate the invalid-discount case, keeping the happy path linear.

**Alternatives.** `shipping_cost` could use `match` with guards (`w if w <= 1.0 => 4.0`); with floating-point thresholds, an `if` chain reads more directly. Representing money as integer cents (`u64`) would make every calculation exact; this exercise keeps `f64` to focus on expressions.
