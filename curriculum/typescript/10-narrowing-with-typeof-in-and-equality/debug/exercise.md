---
title: Checks that check the wrong thing
kind: debug
---

Four helpers for a job-queue configuration:

- `timeoutMs(value)` — the configured timeout in milliseconds; `undefined` means the default of 5000, and `0` means "no timeout" and must be kept.
- `displayName(owner)` — an owner is either `{ name }` or `{ email }`; show whichever it has.
- `itemCount(items)` — a list counts its items, a single string counts as 1, and `null` counts as 0.
- `parsePercent(input)` — a percentage from 0 to 100 given as a number or numeric string, or `undefined` if it is not one.

Two do not compile. Of the others, each passes its type check and returns wrong answers.

## Hints

- Concept: TypeScript narrows on the check you write, not the one you meant: truthiness also rejects `0`, `typeof` reports `'object'` for `null`, and `typeof x === 'number'` accepts `NaN`.
- Approach: read the two compile errors first and ask which union member the check failed to remove. For the others, find an input in the description that the check misclassifies.
- Mechanism: `value === undefined`; `'name' in owner ? owner.name : owner.email`; `if (items === null) return 0; if (Array.isArray(items)) return items.length;`; `Number.isFinite(n)` before the range check.

## On success

Each check now removes exactly the cases it should — no more, no less.

## Solution notes

1. **`timeoutMs`** used `if (!value) return 5000`. The truthiness check narrows away `undefined`, so the code compiled, but it also catches `0`, the documented "no timeout" value. `value === undefined` removes only `undefined`.
2. **`displayName`** read `owner.name` on `{ name: string } | { email: string }`, which is TS2339: the property does not exist on every member. `'name' in owner` narrows to the member that has it.
3. **`itemCount`** tested `typeof items === 'object'` and then read `items.length`: TS18047, *'items' is possibly 'null'*, because `typeof null` is `'object'`. Checking `null` with `===` and arrays with `Array.isArray` separates all three cases. (Adding `items !== null &&` to the old check also compiles, but sends `null` to the "single string" branch, which counts 1.)
4. **`parsePercent`** accepted any `typeof n === 'number'`. `Number('ten')` is `NaN`, a number; and `NaN < 0` and `NaN > 100` are both false, so `NaN` passed the range check. `Number.isFinite(n)` rejects `NaN` and `Infinity` before the range is checked.
