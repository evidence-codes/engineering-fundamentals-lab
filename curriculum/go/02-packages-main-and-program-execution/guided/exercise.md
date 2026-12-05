---
title: An idiomatic greeting package
kind: guided
---

This guided exercise practises package visibility and the toolchain's formatting rules before the main challenge. Work through it in the order of the steps in the lesson's *Guided practice* section.

Implement the exported function `Greet(name string) string` in package `lab`.

- Trim surrounding whitespace from `name`.
- If the trimmed name is empty, greet `World`.
- Return `Hello, <name>!` — for example `Greet("  Ada ")` returns `Hello, Ada!`.
- Put the trimming/defaulting logic in an **unexported** helper function so that it is not part of the package's public API.
- The file must be `gofmt`-clean (tabs for indentation, canonical spacing). One hidden test runs the standard formatter over your file.

## Hints

- Concept: a package's API is the set of identifiers that start with an upper-case letter. Everything else is an implementation detail callers cannot depend on.
- Exported means upper-case first letter. Which of your two functions should callers outside the package see?
- The `strings` package has a function that removes leading and trailing whitespace. Remember that every import must be used.
- If the formatting test fails, compare your indentation and spacing with the worked example. Go uses tabs, puts a space after `func`, and keeps `{` on the same line.

## On success

Your package exposes one deliberate API, hides its implementation detail, and matches the formatting every Go reviewer expects.

## Solution notes

`Greet` is the only exported identifier, so it is the package's entire public API; `normalize` can be renamed, split or deleted later without breaking any importer. The doc comment begins with the identifier's name, which is the convention `go doc` and linters rely on.

The formatting test runs the same formatter as `gofmt` (`go/format`). Go deliberately has one canonical layout, so the test treats formatting as part of correctness rather than style preference.

**Alternatives.** Some would inline the trimming into `Greet`. For two lines that is reasonable; the exercise asks for a helper to practise visibility. In real code, extract a helper when it names a concept (`normalize`) or is reused, not merely to make functions shorter.
