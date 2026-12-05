---
title: A retry policy with a narrow contract
kind: challenge
---

Implement a retry policy whose **types** reject invalid modes at compile time and whose **runtime checks** reject invalid numbers.

- `RetryMode` must be exactly `'fixed' | 'exponential'`.
- `createRetryPolicy(maxRetries, mode)` returns `{ maxRetries, mode, delays }` where `delays` has one entry per retry, starting at a base of 100 ms:
  - `'fixed'` → every delay is 100 (`createRetryPolicy(3, 'fixed').delays` is `[100, 100, 100]`);
  - `'exponential'` → doubling (`[100, 200, 400]` for 3 retries).
  - `maxRetries` must be an integer from 0 to 10; anything else (including `2.5` and `NaN`) throws a `RangeError`.
- `totalDelay(policy)` returns the sum of the delays.
- `DEFAULT_POLICY` is an exported constant equal to `createRetryPolicy(3, 'exponential')`, **typed so that `DEFAULT_POLICY.mode` has type `RetryMode`, not `string`**.

The hidden tests include compile-time checks: `createRetryPolicy(3, 'linear')` must be a type error, and `DEFAULT_POLICY.mode` must be assignable to `RetryMode`.

## Hints

- Concept: types say which *kind* of value is allowed; `number` cannot express "integer between 0 and 10", so that part of the contract needs a runtime check.
- Approach: first make `RetryMode` a literal union and see which compile errors appear. Then fix `DEFAULT_POLICY`'s inferred type. Finally implement the delay calculation and the validation.
- Mechanism: an object literal's string properties widen to `string`; annotate the constant with `: RetryPolicy` (or use `satisfies RetryPolicy` with `as const`). `Number.isInteger(value)` is false for `2.5`, `NaN` and `Infinity`.
- Mechanism: `Array.from({ length: n }, (_, i) => ...)` builds an array of `n` computed values; `100 * 2 ** i` doubles.

## On success

Your contract is now enforced twice: the compiler rejects invalid modes, and the runtime check rejects numbers the type system cannot describe.

## Solution notes

`RetryMode` is a literal union, so `createRetryPolicy(3, 'linear')` is rejected at the call site. `DEFAULT_POLICY` is annotated `RetryPolicy`; without it, a hand-written object literal would infer `mode: string` and fail the contract test. Building it with `createRetryPolicy(3, 'exponential')` also works, because the function's declared return type carries the narrow type — another reason to declare return types on exported functions.

The range check uses `Number.isInteger(maxRetries) && maxRetries >= 0 && maxRetries <= 10`. Writing it positively and negating once avoids the classic `NaN` trap: every comparison with `NaN` is false, so `maxRetries < 0 || maxRetries > 10` alone lets `NaN` through.

**Alternatives.** `satisfies RetryPolicy` keeps the literal `'exponential'` type while still checking the shape, which is useful when later code wants to know the exact mode. A branded `RetryCount` type could carry the validated range through the type system; lesson 23 covers branded types.
