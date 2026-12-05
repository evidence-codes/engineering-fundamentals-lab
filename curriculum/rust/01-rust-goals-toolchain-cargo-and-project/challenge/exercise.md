---
title: Sensor readings
kind: challenge
---

Implement two functions:

- `celsius_to_fahrenheit(celsius: f64) -> f64` using `F = C × 9/5 + 32`.
- `format_reading(label: &str, celsius: f64) -> String` that returns, for example, `"lab: 21.5°C / 70.7°F"` — the label, a colon, the Celsius value and the Fahrenheit value, **each rounded to one decimal place**.

Do not print inside the functions: return the values so the tests can check them.

## Hints

- Rust never mixes integers and floats. Every literal in the conversion must be a float, such as `9.0`.
- `format!` builds a `String` the same way `println!` prints one. A precision specifier inside the braces controls decimal places.
- `{:.1}` rounds to one decimal place. You can also capture variables by name: `{label}`.

## On success

You wrote complete function signatures, respected Rust's explicit numeric types and used `format!` to build an owned `String`.
