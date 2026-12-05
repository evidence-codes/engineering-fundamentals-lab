---
title: The price loader that never failed
kind: debug
---

`LoadPrices` reads lines like `"pen=250"` into a map of item → price in cents, and `AveragePrice` computes the mean. In production a corrupted file loaded "successfully" with missing and zero prices, and an empty file produced an average of `0` that was shown to customers.

Required behaviour:

- any malformed line (no `=`, empty name, or a non-integer price) makes `LoadPrices` return a `nil` map and an error that mentions the line number (1-based), e.g. `line 2: …`;
- a negative price is also an error;
- `AveragePrice` of an empty map returns an error instead of `0`.

`parsePair` is correct — do not change it. Before editing, trace the input `["pen=250", "broken", "pad=x"]` by hand and write down the value of `err` after every statement.

## Hints

- Concept: every call that returns an error needs its own check, immediately after the call.
- Approach: look for an error that is assigned and then overwritten before anything inspects it, and for a failure path that returns `nil` as its error.
- Mechanism: `fmt.Errorf("line %d: %v", i+1, err)` adds the context the specification asks for; `len(prices) == 0` is the precondition for the average.

## On success

You found the three classic error-handling bugs — overwritten, swallowed and missing errors — and made every failure visible to the caller with enough context to act on.

## Solution notes

The original loop called `parsePair` and then `strconv.Atoi`, assigning both errors to the same `err` before checking — so a malformed line's error was overwritten by the (successful or not) parse of an empty value. Checking immediately after each call fixes it. The `if err != nil { return nil, nil }` branch was the second bug: it detected the failure and then reported success. The third was `AveragePrice` dividing by zero-length input and returning `0, nil`.

Prefixing errors with the line number turns "invalid syntax" into "line 2: parse \"broken\": missing '='", which an operator can act on without a debugger.

**Alternatives.** A loader could collect *all* bad lines and return them together (for example with `errors.Join` in Go 1.20+), which is friendlier for configuration files edited by humans. Failing on the first bad line is simpler and is what the specification asks for; the important part in either design is that failure is never silent.
