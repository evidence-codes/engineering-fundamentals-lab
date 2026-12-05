---
title: The CLI nobody could test
kind: debug
---

`run` is supposed to implement `sum N [N...]`: print the total of the integer arguments to **stdout** and return `0`. If any argument is not an integer, it must print `sum: "<arg>" is not an integer` to **stderr** and return `2`. With no arguments it prints `usage: sum N [N...]` to stderr and returns `2`.

The hidden tests call `run` directly with buffers, and every one fails. The code "works" when run by hand — so why can't the tests see it? Find each place where the function bypasses its parameters or reports failure dishonestly.

## Hints

- Where does `fmt.Println` write? Where does the test expect the output to go?
- A function that calls `os.Exit` never returns to its caller — not even to a test. What should `run` do instead?
- Look at which slice the loop ranges over. Is it the one the caller passed in?

## On success

You found every hidden dependency on global process state and made the function's behaviour a pure product of its inputs — which is exactly what made it testable.
