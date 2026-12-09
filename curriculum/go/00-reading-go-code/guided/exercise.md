---
title: Your first Go functions
kind: guided
---

Complete three small functions in `solution.go`. Each step says which section of the lesson explains the syntax you need. Run the tests after each function: the failures for the functions you have not written yet are expected.

1. **Imports (§1, §12).** The starter imports nothing, because an unused import would stop it compiling. When you first use `strings` or `fmt`, add them at the top:

   ```go
   import (
   	"fmt"
   	"strings"
   )
   ```

2. **`Greeting(name string) string` (§2, §6, §10).** Trim surrounding whitespace from `name` with `strings.TrimSpace` and store it with `:=`. If the result is the empty string `""`, return `"Hello, stranger!"`. Otherwise return `"Hello, "` + the trimmed name + `"!"`, so `Greeting("  Ada ")` is `"Hello, Ada!"`.

3. **`PriceTag(name string, price float64) string` (§10).** Return the name, a colon, a space and the price with exactly two decimals: `PriceTag("Tea", 3.5)` is `"Tea: 3.50"`. Use `fmt.Sprintf` with the verbs `%s` and `%.2f`.

4. **`SumEven(nums []int) int` (§2, §7).** Return the sum of the even numbers in `nums`. Start with `total := 0`, loop with `for _, n := range nums`, and add `n` when `n%2 == 0`. Negative even numbers count: `SumEven([]int{1, 2, -4, 5})` is `-2`. An empty or `nil` slice gives `0`.

## Hints

- Concept: each function takes values in and returns a value out; none of them prints anything. The tests call your functions and compare what they return.
- Approach: write the function body in the same order you would in TypeScript — prepare the input, branch, then build the result — and translate each line using the phrasebook tables.
- Mechanism: `strings.TrimSpace(name)`, `fmt.Sprintf("%s: %.2f", name, price)`, and `for _, n := range nums { if n%2 == 0 { total += n } }`. If the compiler says `"fmt" imported and not used`, you added the import before using it — that is fine once the function calls `fmt.Sprintf`.

## On success

You declared variables with `:=`, branched with `if`, formatted a string with verbs, looped over a slice with `range`, and managed imports the way the compiler insists on — the syntax every following Go lesson assumes.

## Solution notes

`Greeting` trims once and reuses the trimmed value, rather than calling `TrimSpace` in both the condition and the result. String concatenation with `+` is fine for a few pieces; `fmt.Sprintf("Hello, %s!", trimmed)` is equally idiomatic.

`PriceTag` relies on `%.2f`, which rounds to two decimal places. It is only for display: a real shop would store prices as integer cents, because a `float64` cannot hold most decimal fractions exactly (the challenge in lesson 1 uses cents for that reason).

`SumEven` uses `n%2 == 0`, which is also true for negative even numbers because Go's `%` keeps the sign of the left operand (`-4 % 2` is `0`, `-3 % 2` is `-1`). Checking `n%2 == 1` for odd numbers would therefore miss negative odd numbers — a classic bug when this logic is inverted. Ranging over a `nil` slice runs zero times, so no special case is needed for empty input.
