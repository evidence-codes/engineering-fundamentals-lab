---
title: Settings of several shapes
kind: challenge
---

A settings file allows a value to be text, a number, an on/off flag, a list of strings, or `null` for "unset". Implement:

- `kindOf(value)` — `'text'`, `'number'`, `'flag'`, `'list'` or `'unset'`.
- `formatSetting(value)` — text in double quotes (`"dark"`), numbers as written (`0`, `2.5`), flags as `on`/`off`, lists joined with `", "` (an empty list is `(empty)`), and `null` as `unset`.
- `parseSetting(raw: unknown)` — the `Setting` if `raw` is one: a string, a **finite** number, a boolean, `null`, or an array whose items are all strings. Anything else (`undefined`, `NaN`, objects, mixed arrays) gives `undefined`.
- `sameSetting(a, b)` — `true` when both are equal: lists compare item by item; everything else with `===`.
- `area(shape)` — the area of a `Circle` (`{ radius }`) or a `Rect` (`{ width, height }`). The shapes have no `type` property: use `in`.

The types are given in the starter. Do not use `as` casts or `any`: narrow instead.

## Hints

- Concept: TypeScript narrows a union after `typeof`, `Array.isArray`, `in` and equality checks — but `typeof null` and `typeof []` are both `'object'`, and falsy values such as `0`, `''` and `false` are real settings.
- Approach: in `kindOf`, check `null` with `===` and arrays with `Array.isArray` before relying on `typeof`. In `parseSetting`, narrow `unknown` one case at a time and return early.
- Mechanism: `if (value === null) return 'unset'; if (Array.isArray(value)) return 'list';` then `switch (typeof value)`; `typeof raw === 'number' && Number.isFinite(raw)`; `Array.isArray(raw) && raw.every(item => typeof item === 'string')`; `'radius' in shape`.

## On success

Every falsy value is handled on purpose, and `unknown` input is narrowed check by check.

## Solution notes

`kindOf` checks `null` and arrays first because `typeof` reports `'object'` for both. After those two checks, the remaining union is `string | number | boolean`, and `typeof` distinguishes them exactly. `formatSetting` uses `kindOf`-style checks rather than truthiness, so `0`, `''` and `false` are formatted instead of being reported as unset.

`parseSetting` starts from `unknown`, where nothing is allowed until a check narrows it. `typeof raw === 'number'` is followed by `Number.isFinite(raw)` because `NaN` and `Infinity` are numbers too. For arrays, `Array.isArray` narrows `unknown` to `any[]`; checking every item with `typeof item === 'string'` is what makes returning it as `string[]` honest. `sameSetting` cannot compare arrays with `===` (that compares identity), so both values are narrowed to arrays first. `area` uses `in` because `Circle` and `Rect` have no shared discriminant property.
