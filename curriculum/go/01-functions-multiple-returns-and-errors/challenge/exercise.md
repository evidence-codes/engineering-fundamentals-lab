---
title: Settings and a fair bill split
kind: challenge
---

Implement two functions in package `lab`.

**`ParsePair(s string) (key, value string, err error)`** parses `"key=value"`:

- split on the **first** `=` (values may contain `=`);
- trim surrounding whitespace from key and value;
- an input without `=` or with an empty key returns an error (and empty strings);
- an empty value is allowed: `"debug="` → `"debug"`, `""`.

**`SplitBill(totalCents, people int) ([]int, error)`** splits a bill into whole cents:

- every share differs by at most one cent and the shares add up exactly to `totalCents`;
- leftover cents go to the **first** people in the slice: `SplitBill(1000, 3)` → `[334, 333, 333]`;
- `people < 1` or `totalCents < 0` returns a `nil` slice and an error.

## Hints

- Concept: every function that can fail returns zero values plus a non-nil error, and `nil` only when everything succeeded.
- Approach: for the split, compute each person's base share and how many cents are left over, then hand the leftovers out one at a time.
- Mechanism: `strings.Cut` splits on the first separator and reports whether it was found; integer `/` and `%` give the base share and the remainder.

## On success

Both functions make every outcome — success and each kind of failure — explicit in their return values, and your split never loses or invents a cent.

## Solution notes

`ParsePair` uses `strings.Cut`, which splits at the first separator and returns a `found` flag — exactly the contract needed, with no index arithmetic. Errors include the quoted input, so a log message identifies the bad line.

`SplitBill` computes `base := totalCents / people` and `extra := totalCents % people`, then gives `base + 1` to the first `extra` people. This guarantees the invariants the tests check: shares differ by at most one, and they sum to the total. Using floats (`float64(total) / 3`) and rounding would sometimes lose or create a cent.

**Trade-offs and alternatives.** Giving the extra cents to the first people is a policy choice; a payment system might instead randomise who pays them or assign them to the organiser. The important design decision is that the policy is deterministic and documented, so tests can pin it down. Named results in `ParsePair` document what the two strings mean; the body still uses explicit returns, because bare returns in a function with several exits hide what is being returned.
