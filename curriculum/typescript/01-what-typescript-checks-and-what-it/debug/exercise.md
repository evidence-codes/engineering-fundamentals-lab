---
title: The configuration that lied
kind: debug
---

`loadConfig` reads JSON text and returns a `Config`. It compiles cleanly, yet in production the retry delay was computed from the string `"500"` and the backoff arithmetic produced nonsense.

The tests describe the intended behaviour:

- numeric fields may be given as numbers **or** numeric strings, and must be returned as numbers;
- `retries` must be a non-negative integer and `delayMs` a positive finite number, otherwise throw a `TypeError`;
- `computeBackoff(config, attempt)` returns `delayMs * 2 ** attempt` as a number.

Before changing code, write down your hypothesis: *why does the compiler accept this program?* Then fix it without using `any`.

## Hints

- Hover over `JSON.parse` in the editor. What is its return type, and what is that type assignable to?
- The annotation on `parsed` is a claim. Change the variable's type to `unknown` and read the compiler errors — they show every place that trusted unchecked data.
- Write a small helper that accepts `unknown` and returns a `number`, converting numeric strings with `Number(...)` and rejecting `NaN`.

## On success

You traced a runtime bug back to an unchecked annotation and replaced the lie with real validation at the boundary.
