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

- Start with the Problems tab: each diagnostic names a flag-related issue. Fix the implicit `any` first by giving the parameter the type it is obviously meant to have.
- `find` can return `undefined`. What should happen in that case according to the specification?
- In the `catch` block, `err` is `unknown`. `parseStrict` sometimes throws a plain string — your message must handle both.

## On success

You migrated code into strict mode and found that the compiler's "annoying" errors were exactly the runtime bugs in the specification.
