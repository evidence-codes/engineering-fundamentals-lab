---
title: One of these, or all of these
kind: challenge
---

Implement:

- **`normaliseId(id: string | number): string`** — a number must be a non-negative integer (otherwise throw a `RangeError`) and becomes its decimal text; a string is trimmed and lower-cased, and must not be empty afterwards (otherwise throw a `TypeError`).
- **`describeList(values)`** — `values` is either a list of only strings or a list of only numbers, never a mix (a mixed list must be a **compile error**). Return `"empty list"`, `"<n> number(s) totalling <sum>"` or `"<n> string(s): <a>, <b>"`, using the singular for one item: `"1 number totalling 5"`, `"2 strings: a, b"`.
- **`AuditedRecord`** — a type with every property of `BaseRecord` **and** of `AuditInfo`. A record missing `updatedBy` must be a compile error.
- **`withAudit(record, by, at)`** — returns a new `AuditedRecord` with `updatedBy` set to `by` trimmed (a blank name throws a `TypeError`) and `updatedAt` set to `at` as ISO 8601 text. The input record is not modified.

## Hints

- Concept: a union value can be any of its members, so you narrow before using member-specific operations; an intersection has every property of every part.
- Approach: in `normaliseId`, branch once with `typeof`. Give `describeList` a union of two readonly array types; inside, check the first element's type to know which you have. Build `AuditedRecord` with `&`.
- Mechanism: `values: readonly string[] | readonly number[]`; `typeof values[0] === 'number'` (after handling the empty list); `(values as readonly number[]).reduce((sum, n) => sum + n, 0)`; `type AuditedRecord = BaseRecord & AuditInfo`; `{ ...record, updatedBy, updatedAt: at.toISOString() }`.

## On success

Your types now say exactly which shapes are allowed: either-or where the data varies, both-at-once where it combines.

## Solution notes

`normaliseId` narrows once with `typeof`, and each branch validates what the type cannot express (an integer, a non-empty string). `describeList` takes `readonly string[] | readonly number[]`, which rejects `['a', 1]` at compile time — `(string | number)[]` would accept it. Inside, TypeScript cannot narrow a union of arrays from one element's `typeof`, so the solution narrows with an explicit check and a type assertion that is justified by the parameter type: every element has the same type as the first. `Array.prototype.every` with a type guard (lesson 11) would remove the assertion.

`AuditedRecord` is an intersection; written with `|`, a record missing `updatedBy` would type-check, and so would reading `title` from a value that is only `AuditInfo` — the compiler would refuse `record.title` on the union. `withAudit` spreads `record` first and the audit fields last, so an `updatedBy` already present on the input is replaced.
