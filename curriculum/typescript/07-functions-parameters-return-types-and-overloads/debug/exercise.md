---
title: Signatures that say the wrong thing
kind: debug
---

Three small helpers:

- `toNumbers(texts)` — parses each text as a base-10 integer.
- `padAll(values, width)` — right-aligns each string or number in a column of `width` characters, using the `pad` helper.
- `nonBlank(names)` — the names that contain something other than whitespace, using the `isBlank` helper.

Two do not compile and one compiles but returns wrong numbers. In each case the problem is in a signature: what a function accepts, what it promises to return, or what a caller passes it.

## Hints

- Concept: callers may pass more arguments than a callback uses; overload signatures hide the implementation signature; a function body with braces and no `return` returns `void`.
- Approach: read each compiler message for the line it points to — then look at the *declaration* the call depends on, not only at the call. For `toNumbers`, write out the arguments `map` passes to its callback.
- Mechanism: `texts.map((text) => Number.parseInt(text, 10))`; replace `pad`'s two overloads with one signature taking `string | number`; give `isBlank` a `return` (or an expression body) and an explicit `: boolean` return type.

## On success

You fixed three bugs whose cause was in a declaration, not at the line that failed.

## Solution notes

1. **`texts.map(parseInt)`** compiles because `parseInt(string, radix?)` fits `map`'s callback type, but `map` passes the index as the second argument. `parseInt('10', 1)` is `NaN` and `parseInt('10', 2)` is 2. An arrow function passes exactly the arguments intended.
2. **TS2769 *No overload matches this call*** in `padAll`: `pad` had overloads for `string` and for `number`, but `padAll` holds a `string | number`. The implementation signature accepts the union, but callers cannot see it. Both overloads returned `string`, so they added nothing: one signature with a union parameter is the fix. (Adding a third overload for the union would also compile, but it would keep two signatures that add nothing.)
3. **TS1345 *An expression of type 'void' cannot be tested for truthiness*** in `nonBlank`: `isBlank` was an arrow function with a block body and no `return`, so it returned `void`. Writing `(text: string): boolean => text.trim().length === 0` fixes it, and the explicit return type would have reported the missing `return` inside `isBlank` itself.
