---
title: An idiomatic greeting package
kind: challenge
---

Implement the exported function `Greet(name string) string` in package `lab`.

- Trim surrounding whitespace from `name`.
- If the trimmed name is empty, greet `World`.
- Return `Hello, <name>!` — for example `Greet("  Ada ")` returns `Hello, Ada!`.
- Put the trimming/defaulting logic in an **unexported** helper function so that it is not part of the package's public API.
- The file must be `gofmt`-clean (tabs for indentation, canonical spacing). One hidden test runs the standard formatter over your file.

## Hints

- Exported means upper-case first letter. Which of your two functions should callers outside the package see?
- The `strings` package has a function that removes leading and trailing whitespace. Remember that every import must be used.
- If the formatting test fails, compare your indentation and spacing with the worked example. Go uses tabs, puts a space after `func`, and keeps `{` on the same line.

## On success

Your package exposes one deliberate API, hides its implementation detail, and matches the formatting every Go reviewer expects.
