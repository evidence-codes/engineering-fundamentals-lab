---
title: Handling what might not be there
kind: challenge
---

Implement four functions. Every possibly missing value must be handled without the non-null assertion `!`.

- `displayName(user)` — the trimmed `name` if it is a non-blank string; otherwise the part of `email` before `@`; otherwise `'Anonymous'`. `name` may be absent or `null`; `email` may be absent.
- `retryCount(settings)` — `settings.retries` if it is set (including `0`), otherwise `3`.
- `findCity(users, id)` — the city of the user with that id in a `Map`, or `undefined` if the user, their address or their city is missing. Its return type must make callers handle `undefined`.
- `parseOptionalInt(raw)` — `undefined` when `raw` is `undefined` or blank; the integer when it is a valid integer string (surrounding spaces allowed); throws a `RangeError` for anything else (such as `'12a'` or `'1.5'`).

## Hints

- Concept: "absent" and "present but falsy" are different. `0` and `''` are real values; only `null` and `undefined` mean missing.
- Approach: for each function, list the inputs that are missing, falsy-but-valid, and invalid, then choose a check that separates exactly those groups.
- Mechanism: `??` defaults only for `null`/`undefined`; `?.` short-circuits on them; `Map.prototype.get` returns `V | undefined`. `Number.isInteger(Number(s))` plus a blank check validates integer strings.
- Mechanism: `typeof user.name === 'string' && user.name.trim() !== ''` narrows `string | null | undefined` to a non-blank string.

## On success

Your functions distinguish missing values from falsy ones, and their types tell callers the truth about what can be absent.

## Solution notes

`displayName` narrows step by step: `typeof name === 'string'` removes `null` and `undefined`, then the trimmed value is checked for blankness. The email fallback uses `split('@')[0]`; an email that starts with `@` produces `''`, which falls through to `'Anonymous'` — a deliberate truthiness check, because a blank display name is no better than none.

`retryCount` is the `??` versus `||` case: `0` retries is a meaningful setting. `findCity` is a single optional chain, `users.get(id)?.address?.city ?? undefined`, which also normalises `null` to `undefined`. Its declared return type `string | undefined` is the contract: the hidden compile test shows that callers cannot pass the result where a `string` is required without narrowing.

`parseOptionalInt` separates three outcomes — absent, valid and invalid — into `undefined`, a number and an exception. The blank check matters because `Number('')` and `Number('  ')` are `0`, not `NaN`.

**Alternatives.** Returning a result object (`{ ok: true, value } | { ok: false, error }`) instead of throwing makes the invalid case part of the type; lesson 9 on discriminated unions develops that pattern.
