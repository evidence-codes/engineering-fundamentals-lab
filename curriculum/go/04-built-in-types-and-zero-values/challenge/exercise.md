---
title: Inventory snapshot
kind: challenge
---

Using the provided `Item` type, implement:

- `Describe(it Item) string` — `"<name>: <qty> @ $<dollars>.<cents>"`, e.g. `Item{"Pen", 3, 105, false}` → `"Pen: 3 @ $1.05"`. An empty name is shown as `(unnamed)`, so the zero `Item` describes as `"(unnamed): 0 @ $0.00"`.
- `TotalValue(items []Item) int64` — the sum of `Quantity × PriceCents` over items that are **not** discontinued.
- `CountByName(items []Item) map[string]int` — how many items share each name. Always return a non-nil map that the caller can add to, even for `nil` input.
- `RuneLength(s string) int` — the number of characters (runes), not bytes: `RuneLength("héllo")` is 5.

## Hints

- Concept: every Go type has a zero value; design your code so the zero `Item` and a `nil` slice need no special cases — except where the zero value cannot work, such as writing to a nil map.
- Approach: implement `Describe` and `RuneLength` first (pure formatting), then the two functions that loop over items.
- Mechanism: `fmt.Sprintf("$%d.%02d", cents/100, cents%100)` formats cents. `int64(it.Quantity) * it.PriceCents` converts before multiplying. `make(map[string]int)` creates a writable map. `utf8.RuneCountInString` counts runes.

## On success

You used zero values where they help, explicit conversions where Go requires them, and avoided the one zero value that panics.

## Solution notes

`Describe` substitutes `(unnamed)` for the zero string and otherwise formats the zero `Item` naturally: `0` and `$0.00` need no special case. Formatting cents with integer division and `%02d` avoids floating point entirely.

`TotalValue` converts `Quantity` to `int64` *before* multiplying, so the product is computed in 64 bits. `CountByName` uses `make`, so the returned map is writable and the `counts[name]++` idiom works from the first item; the test that adds to the result of `CountByName(nil)` would panic with a nil map. `RuneLength` delegates to `utf8.RuneCountInString`; `len([]rune(s))` gives the same answer but allocates a slice.

**Trade-off.** Prices in integer cents, as here, avoid floating-point rounding; a real system might use a decimal type and a currency code. `Quantity` is an `int` because it counts things; `PriceCents` is `int64` because money totals can exceed 32 bits on some platforms where `int` is 32-bit.
