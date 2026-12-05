---
title: When inference disagrees with you
kind: debug
---

Three small functions do not compile, and one of them also has a runtime bug. The intended behaviour:

- `parsePort(raw)` trims the input and returns it as a number; it throws a `RangeError` unless the result is an integer from 1 to 65535.
- `averageLatency(samples)` takes numeric strings such as `'12.5'` and returns their average; for an empty list it returns `0`.
- `initialStatus()` returns the status `'idle'`.

For each compile error, write down the type TypeScript **inferred** and where it inferred it from, before changing anything. Keep the exported signatures as they are.

## Hints

- Concept: a variable's type is fixed when it is declared, usually from its initial value. A later assignment cannot change it.
- Approach: for each error, find the declaration whose inferred type is too narrow or too wide for how the variable is used later, and change the declaration — not the later use.
- Mechanism: `let x = raw.trim()` makes `x` a `string` forever; `let status = 'idle'` widens to `string`, which is not assignable to the `Status` union; `sum += s` with a `string` would be string concatenation in JavaScript, so TypeScript rejects it for a `number` variable.
- Once it compiles, read the failing test: what does `0 / 0` evaluate to?

## On success

You traced each error back to the declaration where the type was decided — the habit that makes inference errors quick to fix.

## Solution notes

1. **`parsePort`.** `let port = raw.trim()` infers `string`, so `port = Number(port)` cannot assign a `number`. Use a separate `const port = Number(raw.trim())`. Reusing one variable for two types is legal in JavaScript but hides a conversion; TypeScript's rule pushes you toward naming each stage.
2. **`averageLatency`.** `sum += sample` tried to add a `string` to a `number`; convert with `Number(sample)`. The runtime bug was the empty list: `0 / 0` is `NaN`, so return `0` early. TypeScript cannot catch that, because `NaN` is a valid `number`.
3. **`initialStatus`.** `let status = 'idle'` widens to `string`, which is not assignable to `Status`. `const status = 'idle'` keeps the literal type; `let status: Status = 'idle'` works if the variable must change later. Returning the literal directly is simplest.
