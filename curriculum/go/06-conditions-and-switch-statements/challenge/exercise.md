---
title: Classify, look up and scan
kind: challenge
---

Implement:

- `ClassifyStatus(code int) string` — `"informational"` (100–199), `"success"` (200–299), `"redirect"` (300–399), `"client error"` (400–499), `"server error"` (500–599), otherwise `"unknown"`.
- `Lookup(prices map[string]int, item string) (string, error)` — `"<item>: <price>"` when the item exists (a price of 0 is a real price), otherwise an error mentioning the item.
- `IsWeekend(day string) (bool, error)` — `true` for `sat`/`sun`, `false` for `mon`–`fri`, in any letter case; an error for anything else.
- `FirstError(lines []string) (int, bool)` — scans lines in order: lines starting with `#` are comments and skipped; a line `END` stops the scan; the first line starting with `ERROR` returns its index and `true`. If the scan ends without an error, return `-1, false`.

## Hints

- Concept: Go's `switch` never falls through and `break` inside it leaves only the `switch`; `if v, ok := m[k]; ok` scopes a lookup to its condition.
- Approach: use a tagless `switch` for ranges, the comma-ok form for the map, a `switch` with several values per case for days, and a loop containing a `switch` for scanning — deciding how `END` leaves the loop.
- Mechanism: `case code >= 100 && code < 200:`; `if price, ok := prices[item]; ok { ... }`; `case "sat", "sun":`. In `FirstError`, `strings.HasPrefix` classifies lines; leave the loop with `return -1, false` (or a labelled `break`).

## On success

You used each conditional form for what it does best — and avoided the two `switch` behaviours that surprise people coming from C-family languages.

## Solution notes

`ClassifyStatus` uses a tagless `switch` with explicit ranges, so case order does not matter for correctness; with only lower bounds (`code >= 500`, `code >= 400`, …) the order would carry the logic. `Lookup` uses the comma-ok form, because `prices[item]` alone returns 0 for both "missing" and "free".

`IsWeekend` normalises once in the `switch` tag and lists several values per case — no fall-through needed. `FirstError` uses a tagless `switch` inside the loop: `continue` for comments works as expected, because `continue` always refers to the loop. `END` returns immediately, because a bare `break` there would only leave the `switch` and the scan would carry on past `END` — the hidden test with an `ERROR` after `END` checks exactly that.

**Alternative.** A labelled `break scan` followed by `return -1, false` after the loop is equivalent. Prefer `return` when there is nothing left to do after the loop.
