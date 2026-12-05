---
title: Every error reaches the caller
kind: challenge
---

Implement:

- `ParseOrder(line string) (item string, cents int, err error)` — a line `item:quantity:unitCents`, for example `pen:2:150` → `"pen"`, `300`. Surrounding spaces in each field are ignored. Errors: not exactly three fields; an empty item; a quantity or price that is not a non-negative integer. Error messages must name the field (`quantity`, `price`) and wrap the `strconv` error with `%w` where there is one.
- `Total(lines []string) (int, error)` — the sum of `ParseOrder` totals; blank lines are skipped. The first bad line returns an error that mentions its 1-based line number and wraps the original error.
- `Unique(words []string) []string` — the words without repeats, in first-seen order. Calls must be independent of each other.
- `Tally() (add func(string), counts func() map[string]int)` — `add` counts a word; `counts` returns the current counts as a **copy**, so a caller changing the returned map does not change the tally.

## Hints

- Concept: `:=` inside a block declares new variables that disappear when the block ends; per-call state must be created inside the call; a map value is a reference to shared data.
- Approach: in `ParseOrder`, return as soon as a check fails, so there is never an outer `err` to shadow; build `Total` the same way. Create the `seen` map inside `Unique`, and give `Tally` one map captured by both closures.
- Mechanism: `fields := strings.Split(line, ":")`; `quantity, err := strconv.Atoi(strings.TrimSpace(fields[1])); if err != nil || quantity < 0 { return "", 0, fmt.Errorf("quantity %q: %w", fields[1], err) }` (use `errors.New` for the negative case); `fmt.Errorf("line %d: %w", i+1, err)`; `maps.Clone(tally)`.

## On success

Your functions return every error they meet, keep no state between calls unless they mean to, and never hand out their internal map.

## Solution notes

`ParseOrder` checks each field and returns immediately on failure, so every `:=` declares variables in the function's top-level block — there is no inner block whose `err` could hide the outer one. Wrapping with `%w` keeps the `strconv.NumError` inspectable with `errors.As` (lesson 22). A negative number parses successfully, so it needs its own error.

`Total` adds context (`line 3: …`) and wraps again, so callers can still reach the original error. `Unique` creates its `seen` map per call; a package-level map would make the second call drop words seen in the first — the hidden test calls it twice.

`Tally` returns `maps.Clone(counts)`. Returning the map itself would give callers a reference to the internal state: a caller deleting a key would silently change future results. **Note:** the closures are not safe to call from several goroutines; lesson 35 covers that.
