---
title: The variable you meant
kind: debug
---

Four helpers:

- `Port(env)` — the `PORT` setting: 8080 when it is missing, the number when it is valid, and an error when it is not a whole number from 1 to 65535.
- `Unique(words)` — the words without repeats, in first-seen order.
- `CleanAll(parts)` — every part with surrounding whitespace trimmed.
- `IndexOf(words, target)` — the index of `target`, or `-1`.

Two do not compile. Two compile, pass `go vet`, and return wrong results — one always, one only from the second call onwards.

## Hints

- Concept: `:=` in an inner block declares new variables that hide outer ones; a variable named like a package hides the package; package-level variables live for the whole program; variables declared in a loop body do not exist after the loop.
- Approach: for each name on a suspicious line, find the declaration it refers to — the innermost one in scope. Check which variables the return statements actually read.
- Mechanism: in `Port`, `port, err = strconv.Atoi(raw)`; move `seen` into `Unique`; rename the `strings` variable; declare `found := -1` before the loop, or `return i` from inside it.

## On success

You found four bugs in which a name referred to a different variable — or a longer-lived one — than the author intended.

## Solution notes

1. **`CleanAll`** declared a variable called `strings`, which hid the `strings` package for the rest of the function: *strings.TrimSpace undefined (type []string has no field or method TrimSpace)*, plus *"strings" imported and not used*. Renaming the variable makes the package visible again.
2. **`IndexOf`** declared `found` inside the `if` block, so it was unused there and *undefined* after the loop. Declaring `found := -1` before the loop (and assigning with `=`) or returning `i` directly fixes both errors — and gives the required `-1` when nothing matches.
3. **`Port`** used `port, err := strconv.Atoi(raw)` inside the `if` block, which declared new `port` and `err` variables there. The function always returned the outer `8080` and `nil`. `=` assigns the outer variables.
4. **`Unique`** stored `seen` at package level, so words seen by an earlier call were treated as repeats in later calls. A map created inside the function lives exactly as long as one call needs it.
