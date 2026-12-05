---
title: The CLI nobody could test
kind: debug
---

`run` is supposed to implement `sum N [N...]`: print the total of the integer arguments to **stdout** and return `0`. If any argument is not an integer, it must print `sum: "<arg>" is not an integer` to **stderr** and return `2`. With no arguments it prints `usage: sum N [N...]` to stderr and returns `2`.

The hidden tests call `run` directly with buffers, and every one fails. The code "works" when run by hand — so why can't the tests see it? Find each place where the function bypasses its parameters or reports failure dishonestly.

## Hints

- Concept: the function must behave entirely through its parameters and return value, because that is the only way a test (or another program) can observe it.
- Where does `fmt.Println` write? Where does the test expect the output to go?
- A function that calls `os.Exit` never returns to its caller — not even to a test. What should `run` do instead?
- Look at which slice the loop ranges over. Is it the one the caller passed in?

## On success

You found every hidden dependency on global process state and made the function's behaviour a pure product of its inputs — which is exactly what made it testable.

## Solution notes

Each defect made `run` depend on something other than its parameters:

- `fmt.Println` writes to the process's real stdout, so the buffers passed by the test stayed empty. `fmt.Fprintln(stdout, …)` and `fmt.Fprintf(stderr, …)` write where the caller asked.
- Ranging over `os.Args[1:]` ignored the `args` parameter. In a test binary `os.Args` contains test flags such as `-test.v`, which is why that loop failed so strangely.
- `os.Exit(2)` inside `run` terminated the whole test binary. Returning `2` lets the caller decide — `main` still exits with it.
- The usage path returned `0`, telling scripts that a misuse succeeded.

**General lesson.** A function is testable when its observable behaviour is fully determined by its inputs and visible in its outputs. Hidden reads of global state (`os.Args`, `os.Stdout`, the clock, environment variables) are the usual reason code "works" but cannot be tested.
