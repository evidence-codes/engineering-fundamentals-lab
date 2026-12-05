---
title: The report that will not build
kind: debug
---

`Summary` formats a short inventory report, but `go test` refuses to run. There are **three** problems hidden in this file: one the compiler rejects, one that `go vet` rejects, and one logic bug that only a test will reveal.

Expected behaviour:

- `Summary("widgets", 3)` returns `widgets: 3 in stock`.
- `Summary("widgets", 0)` returns `widgets: out of stock`.
- A negative count is a data error and returns `widgets: invalid count -2`.

Fix them one at a time. After each run, read the first diagnostic, find the line it names, and state what the tool is complaining about before you edit.

## Hints

- Read the *first* error only. Compiler errors stop the build before vet runs, so you will see the vet complaint only after the compile error is gone.
- `%s` formats strings and `%d` formats integers. `go vet` compares each verb with the type of its argument.
- Trace `Summary("widgets", 0)` and `Summary("widgets", -2)` through the conditions by hand. Which branch does each one reach?

## On success

You used the toolchain's layers — compiler, vet, tests — as a sequence of increasingly specific checks, and fixed each problem with evidence rather than guesswork.
