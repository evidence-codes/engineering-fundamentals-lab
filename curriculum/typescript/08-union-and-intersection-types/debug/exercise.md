---
title: Either, both, or neither
kind: debug
---

Three helpers:

- `normaliseTags(input)` — `input` is a comma-separated string or an array of strings; return the tags trimmed and lower-cased, without empty ones.
- `newDraft(id)` — a draft order: `{ id, status: 'draft', total: 0 }`. A `DraftOrder` is an `Order` whose status is `'draft'` instead of `'paid'` or `'shipped'`.
- `withOverrides(defaults, overrides)` — the defaults with each override applied, plus `overridden`: the names of the settings actually changed. An override whose value is `undefined` changes nothing.

Two do not compile (the compiler also reports a couple of follow-on errors that disappear with the first fix). One compiles and returns the defaults unchanged.

## Hints

- Concept: on a union you may only use what every member has; an intersection that demands two incompatible types for one property is `never`; at run time, later spreads win and `undefined` values are copied too.
- Approach: for `normaliseTags`, narrow the input to one shape first. For `DraftOrder`, read what type `status` would need to have in both parts. For `withOverrides`, write out the object each spread produces, in order.
- Mechanism: `const parts = Array.isArray(input) ? input : input.split(',')`; `type DraftOrder = Omit<Order, 'status'> & { status: 'draft' }`; build the result from `{ ...defaults }` and copy only keys whose override value is not `undefined`.

## On success

You fixed a union used as if it were one type, an intersection that could never exist, and a merge whose types were right but whose values were not.

## Solution notes

1. **TS2339** in `normaliseTags`: `toLowerCase` exists on `string` but not on `string[]`, so it cannot be called on `string | string[]`. `Array.isArray` narrows the input to one shape, and the rest of the function handles an array of strings.
2. **`DraftOrder` was `never`.** `Order` requires `status: 'paid' | 'shipped'` and the other part requires `status: 'draft'`; no string is both, so TypeScript reduced the whole intersection to `never` and reported *Type 'string' is not assignable to type 'never'* for every property in `newDraft`. `Omit<Order, 'status'>` removes the old property before the intersection adds the new one.
3. **`withOverrides`** spread `overrides` first and `defaults` second, so every default overwrote its override. The type was satisfied either way. Reversing the spreads alone is not enough: `{ verbose: undefined }` would copy `undefined` over the default and be listed as overridden. Copying only defined values handles both.
