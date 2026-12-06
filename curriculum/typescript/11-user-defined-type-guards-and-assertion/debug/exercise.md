---
title: Guards that lie
kind: debug
---

Three helpers built on type guards and an assertion function:

- `isUser(input)` decides whether input is a `User` (`{ id: string; name: string }`), and `greet(input)` uses it.
- `assertDefined(value, name)` throws `"<name> is required"` for `undefined`; `portOf(config)` uses it to read a required port.
- `quantity(q)` keeps positive numbers, parses strings, and returns 0 for everything else.

Two problems stop the file compiling. After that, the tests show that two of the guards promise more than they check.

## Hints

- Concept: the compiler believes a type guard completely — `true` proves the whole type, and `false` proves it is *not* that type — and assertion functions can only be called through names with an explicit type.
- Approach: fix the two compile errors from their messages. Then, for each guard, list what its return type claims and what the body actually checks, for the `true` result and for the `false` result.
- Mechanism: the predicate must name a parameter (`input is User`); write `assertDefined` as a `function` declaration; check `typeof input.name === 'string'` too; in `quantity`, narrow with `typeof q === 'number'` and test positivity separately.

## On success

Every guard now proves exactly what its type says — in both branches.

## Solution notes

1. **`isUser(input: unknown): value is User`** named a parameter that does not exist: TS1225, *Cannot find parameter 'value'*. The predicate must name the guarded parameter, `input is User`. Without a valid predicate, `greet` also reports TS18046, *'input' is of type 'unknown'*; that error disappears with the fix.
2. **`assertDefined`** was an arrow function stored in a `const` without a type annotation. Calling it is TS2775, *Assertions require every name in the call target to be declared with an explicit type annotation*. Because the assertion is not applied, `return config.port` also reports TS2322 (*'number | undefined' is not assignable to 'number'*). A `function` declaration (or a `const` with an explicit function type) fixes both.
3. **`isUser`** checked only `id`, yet claimed the whole `User`. `greet` trusted it and called `input.name.toUpperCase()` on `{ id: 'u1' }`, a `TypeError` at runtime. A guard must check every property its type promises.
4. **`isPositiveNumber`** returned `false` for `-3`, and a `false` result tells the compiler that `q` is **not** a number — so in the rest of `quantity`, `q` had type `string`, and `q.trim()` compiled but crashed for `-3` and `0`. A guard must be exactly as wide as its type: `typeof q === 'number'` is, `typeof q === 'number' && q > 0` is not. Positivity is a separate check on the narrowed value.
