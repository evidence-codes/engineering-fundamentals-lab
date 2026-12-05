---
title: Settings updates without surprises
kind: challenge
---

Using the provided `Settings` type, implement:

- A type **`SettingsUpdate`**: every top-level setting optional; `notifications` may contain only `email` and/or `sms`. Unknown properties in an update literal must be a **compile error** (the hidden tests check this with `@ts-expect-error`).
- `applyUpdate(current, update)` — returns a **new** `Settings` with the provided values applied. Nested `notifications` are merged, so `{ notifications: { sms: true } }` keeps the current `email` value. A `fontSize` outside the integers 8–72 throws a `RangeError`. Neither `current` nor its nested object may be modified, and the result must not share the nested object with `current`.
- `changedKeys(a, b)` — the top-level keys whose values differ, in the order `theme`, `fontSize`, `notifications` (notifications differ if either flag differs).

## Hints

- Concept: TypeScript checks extra properties only on fresh object literals against a precise type, and a spread copy shares everything below the first level.
- Approach: write `SettingsUpdate` first — `Partial` of the top level, with a `Partial` notifications type. Then build the result in two levels: spread the top level, and spread `notifications` separately.
- Mechanism: `type SettingsUpdate = { theme?: Theme; fontSize?: number; notifications?: Partial<Settings['notifications']> }`. Return `{ ...current, ...topLevelChanges, notifications: { ...current.notifications, ...update.notifications } }`.
- Mechanism: `Object.keys` returns `string[]`; iterate a typed list such as `const KEYS = ['theme', 'fontSize', 'notifications'] as const` instead.

## On success

Your update function rejects typos at compile time, validates what types cannot express, and never changes data it was given.

## Solution notes

`SettingsUpdate` spells out the updatable fields. Because it has no index signature, a literal such as `{ colour: 'red' }` is an excess-property error at the call site — the compile-time test depends on that. Typing the parameter as `Partial<Settings>` would almost work, but would require a *complete* `notifications` object, so `{ notifications: { sms: true } }` would not type-check.

`applyUpdate` validates first, then builds a new object in two levels. `notifications` gets its own spread, so the result never shares the nested object and a partial nested update keeps the other flag. Because `undefined` is spread as a real value, the solution only copies top-level fields that are not `undefined` — otherwise `{ theme: undefined }` would erase the theme.

`changedKeys` iterates a typed `as const` key list, so each `key` has type `keyof Settings`, and compares `notifications` field by field.

**Alternatives.** A deep-merge utility generalises the nested merge, at the cost of losing per-field control (for example, validation). `structuredClone` copies deeply but does not merge.
