---
title: The report that will not build (compiler, vet, tests)
kind: debug
---

`Summary` formats a short inventory report, but `go test` refuses to run. There are **three** problems hidden in this file: one the compiler rejects, one that `go vet` rejects, and one logic bug that only a test will reveal.

Expected behaviour:

- `Summary("widgets", 3)` returns `widgets: 3 in stock`.
- `Summary("widgets", 0)` returns `widgets: out of stock`.
- A negative count is a data error and returns `widgets: invalid count -2`.

Fix them one at a time. After each run, read the first diagnostic, find the line it names, and state what the tool is complaining about before you edit.

## Hints

- Concept: the toolchain checks in layers — the compiler first, then the vet checks that `go test` runs, then your tests. Each layer only reports once the previous one is satisfied.
- Read the *first* error only. Compiler errors stop the build before vet runs, so you will see the vet complaint only after the compile error is gone.
- `%s` formats strings and `%d` formats integers. `go vet` compares each verb with the type of its argument.
- Trace `Summary("widgets", 0)` and `Summary("widgets", -2)` through the conditions by hand. Which branch does each one reach?

## On success

You used the toolchain's layers — compiler, vet, tests — as a sequence of increasingly specific checks, and fixed each problem with evidence rather than guesswork.

## Solution notes

The three defects belong to three different layers, which is the point of the exercise:

1. **Compiler:** `"os"` was imported and unused. Go refuses to compile it, so this is the first and only error you see initially.
2. **Vet:** `%s` was used for an `int`. The program compiles, but `go test` runs the `printf` vet check and fails before running tests. The fix is `%d`.
3. **Logic:** the conditions were ordered so that `count <= 0` caught negative counts before the "invalid" branch could run, making that branch unreachable. Reordering — invalid first, then zero, then the normal case — and tightening `<= 0` to `== 0` fixes it. Neither the compiler nor vet can know the intended semantics; only a test can.

**Habit to keep.** Fix one diagnostic at a time and rerun. Several later errors are often consequences of the first, and fixing them blindly wastes effort.
