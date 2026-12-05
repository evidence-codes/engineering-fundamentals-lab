---
title: Parse an untrusted user record
kind: challenge
---

Data arrives from an HTTP request body as `unknown`. Implement `parseUser(value: unknown): User`.

Rules:

- The value must be a non-null object that is **not** an array; otherwise throw a `TypeError`.
- `name` must be a string that is non-empty after trimming. Return it trimmed.
- `age` must be an integer between 0 and 150 inclusive. Throw a `RangeError` for an integer outside that range and a `TypeError` for anything that is not an integer number.
- `email` is optional. When present it must be a string containing `@`; when absent, leave it out of the result.
- Do not use `any` or `as` — prove each property's type with a runtime check.

## Hints

- Start with a type guard `isRecord(value: unknown): value is Record<string, unknown>`. Remember what `typeof null` returns.
- Narrowing the object does not narrow its properties. Read each property into a local `const` and check it with `typeof` before using it.
- `Number.isInteger` returns false for strings, NaN, Infinity and fractions, so one call covers several invalid cases. Check the type first, then the range, so you can throw the right error class.
- For the optional field, handle `value.email === undefined` first; only validate the string when it is present.

## On success

You turned an `unknown` value into a typed object using checks that survive type erasure — the same technique every safe API boundary relies on.
