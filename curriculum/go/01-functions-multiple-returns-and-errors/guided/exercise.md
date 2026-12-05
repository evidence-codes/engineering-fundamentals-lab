---
title: Calculate an order total
kind: guided
---

Implement `CalculateTotal(price float64, quantity int) (float64, error)`.

1. A negative price is invalid: return `0` and a non-nil error.
2. A quantity less than or equal to zero is invalid: return `0` and a non-nil error.
3. Otherwise return `price × quantity` and a `nil` error.

Write the two validation branches first, run the tests, then add the calculation.

## Hints

- Concept: decide which inputs are valid *before* calculating anything, so invalid values never flow into the arithmetic.
- Approach: one `if` per rule, each returning immediately; the calculation is the last line of the function.
- Mechanism: `errors.New("...")` creates an error value, and `float64(quantity)` converts the integer so it can be multiplied by the price.

## On success

You validated inputs before computing, returned a zero value alongside every error, and used `nil` to signal success — the pattern every Go function that can fail follows.

## Solution notes

Each rule is a guard clause that returns early, so the successful calculation sits at the end, un-indented. Returning `0` with the error follows the convention that callers must ignore other results when `err != nil`; returning, say, `-1` would invite callers to treat it as a sentinel.

Including the bad value in the message (`fmt.Errorf("invalid quantity %d", quantity)`) makes failures diagnosable from a log line alone.

**Alternatives.** Money is usually represented in integer cents rather than `float64`, because binary floating point cannot represent most decimal fractions exactly. The challenge exercise uses cents for that reason; this guided exercise keeps the prototype's original float signature to focus on the error pattern.
