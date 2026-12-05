---
title: The project that only compiled without strict
kind: debug
---

This module was written in a project with `strict: false`. It has just been moved into a strict project and no longer compiles. Worse, two of the compiler's complaints point at real runtime bugs.

Required behaviour:

- `findUserName(users, id)` returns the user's name, or `"unknown"` when no user has that id.
- `parsePercent(text)` returns the percentage as a number (`"42%"` → `42`). If parsing throws, it returns `{ error: <message> }` where the message is a readable string even when the thrown value is not an `Error`.
- `formatTotals(totals)` joins entries as `"name=value"` separated by `", "`.

Fix the code so it compiles under `strict` **and** behaves correctly. Do not use `any`, `as`, or `!`, and do not change the exported signatures' intent.

## Hints

- Concept: each new compiler error after the migration is either a missing annotation or a place where the old code assumed a value existed. Ask which of the two each one is.
- Start with the Problems tab: each diagnostic names a flag-related issue. Fix the implicit `any` first by giving the parameter the type it is obviously meant to have.
- `find` can return `undefined`. What should happen in that case according to the specification?
- In the `catch` block, `err` is `unknown`. `parseStrict` sometimes throws a plain string — your message must handle both.

## On success

You migrated code into strict mode and found that the compiler's "annoying" errors were exactly the runtime bugs in the specification.

## Solution notes

`formatTotals` only needed an annotation: `Record<string, number>` states what the function already assumed. That was the purely mechanical error. The other two errors were real bugs:

- `users.find(...)` returns `User | undefined`; the old code dereferenced it and would have thrown `TypeError: Cannot read properties of undefined` for an unknown id. `user?.name ?? 'unknown'` implements the specified fallback in one expression.
- `parseStrict` throws a *string*, so `err.message` was `undefined` and the caller received `{ error: undefined }`. `err instanceof Error ? err.message : String(err)` handles both kinds of thrown value.

**Why not `!` or `as`?** `user!.name` would compile and crash for unknown ids, and `(err as Error).message` would compile and return `undefined` for thrown strings — both re-introduce exactly the bugs strict mode revealed. A useful migration habit: for each strict-mode error, decide whether it is "missing annotation" (add one) or "missing case" (handle it), and never silence it.
