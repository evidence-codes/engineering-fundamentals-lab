---
id: go-06
title: Conditions and switch statements
minutes: 55
prerequisites: [go-05]
status: draft
---

## Objectives

- Write `if` statements with initialisers (`if v, ok := m[k]; ok`) and state the scope of the variables they declare.
- Structure functions with early returns so the main path stays unindented.
- Use `switch` with values, multiple values per case, no tag (as an `if`/`else` chain) and an initialiser, and explain why Go does not fall through between cases.
- Recognise that `break` inside a `switch` leaves the `switch`, not the enclosing loop, and exit loops correctly with labels or `return`.

## Recall before reading

- From lesson 3: where is a variable declared with `:=` inside an `if` block visible?
- From lesson 4: what does reading a missing key from a map return? How do you tell "missing" from "zero"?
- In C, Java or JavaScript, what happens when a `case` has no `break`?

## Why this matters

Conditionals are where intent becomes behaviour, and Go's versions are deliberately strict. Conditions must be booleans, so there is no truthiness to misread. Variables declared in an `if` initialiser disappear after the statement, which keeps lookups and error checks tightly scoped. `switch` does not fall through, removing the classic missing-`break` bug — but programmers coming from C-family languages then write empty cases expecting fall-through, or a `break` expecting to leave a loop. Each of these surprises produces code that compiles and quietly does the wrong thing, which is why they are worth learning precisely.

## Explanation

### `if` with an initialiser

```go
if price, ok := prices[item]; ok {
    fmt.Println(item, price)
} else {
    fmt.Println(item, "not found")      // price and ok are visible in else too
}
// price and ok do not exist here
```

The initialiser runs first; its variables are scoped to the whole `if`/`else` chain. The same form is idiomatic for errors: `if err := save(); err != nil { return err }`.

Conditions must be `bool`. `if count { }` does not compile: *non-boolean condition in if statement*.

### Early returns keep the happy path left-aligned

```go
func Charge(amount int64, balance int64) (int64, error) {
    if amount <= 0 {
        return balance, errors.New("amount must be positive")
    }
    if amount > balance {
        return balance, ErrInsufficientFunds
    }
    return balance - amount, nil
}
```

Each guard handles a failure and returns; the main logic ends unindented at the bottom. Avoid `else` after a branch that returns.

### `switch`

```go
switch day {
case "sat", "sun":                 // several values in one case
    return true
case "mon", "tue", "wed", "thu", "fri":
    return false
default:
    return false
}
```

- Cases are evaluated top to bottom; the first match runs, then the `switch` ends. **There is no implicit fall-through**, so no `break` is needed.
- An empty case does nothing. `case "sat":` followed by `case "sun": return true` does *not* make `"sat"` return true — list both values in one case.
- `fallthrough` exists as an explicit keyword, transferring control to the next case's body without testing it. It is rare in idiomatic code.

### `switch` without a tag

```go
switch {
case code >= 500:
    return "server error"
case code >= 400:
    return "client error"
case code >= 200 && code < 300:
    return "success"
default:
    return "other"
}
```

A tagless `switch` is a cleaner `if`/`else if` chain. Order matters: the first true case wins. A `switch` can also have an initialiser: `switch n := len(items); { case n == 0: ... }`.

### `break` inside `switch` inside a loop

```go
for _, line := range lines {
    switch line {
    case "END":
        break          // leaves the switch only — the loop continues!
    }
}
```

`break` applies to the innermost `for`, `switch` or `select`. To leave the loop, label it:

```go
scan:
    for _, line := range lines {
        switch line {
        case "END":
            break scan
        }
    }
```

Inside a function, `return` is often clearer. `continue` always applies to the loop, so it works as expected inside a `switch`.

## Worked example

**Task.** Parse a log level from a line prefix and decide whether to alert.

```go
func ShouldAlert(line string, onCall bool) bool {
    level, _, found := strings.Cut(line, ":")
    if !found {
        return false
    }
    switch strings.ToUpper(strings.TrimSpace(level)) {
    case "ERROR", "FATAL":
        return true
    case "WARN":
        return onCall
    default:
        return false
    }
}
```

**Reasoning.**

- The guard handles malformed lines first and returns, so the main logic is not nested inside an `else`.
- `strings.Cut` returns three values; `_` discards the part after the colon.
- The `switch` normalises once in its tag expression; multiple values share a case instead of relying on fall-through.
- Every path returns explicitly; there is no state to track, and no case can accidentally run another.

## Guided practice

1. In the challenge, write `ClassifyStatus` with a tagless `switch` and order the cases deliberately. What happens if a broad case comes first?
2. Implement `IsWeekend` with multiple values per case. Before running, predict what `case "sat":` on its own line followed by `case "sun":` would do.
3. Write `FirstError` with a `switch` inside the loop. Use a plain `break` for `END` first, run the tests, and read which one fails. Then fix it with `return` or a labelled `break`.

## Common mistakes

- **Expecting fall-through.** Empty cases do nothing; list several values in one case.
- **`break` to leave a loop from inside a `switch`.** It only leaves the `switch`.
- **Using `if`-initialiser variables after the statement.** They are out of scope.
- **Non-boolean conditions.** Compare explicitly: `if n != 0`.
- **Deeply nested `else` chains.** Return early from failure branches.

## Cross-language connection

TypeScript's `switch` falls through unless you `break`, and TypeScript's `if` accepts truthy values — Go removes both behaviours. Rust's `match` (Rust lesson 12) is closest to Go's `switch` without fall-through, but adds exhaustiveness checking: the compiler rejects a `match` that misses a case, while a Go `switch` without `default` silently does nothing for unhandled values. Labelled `break` exists in all three languages.

## Trace before running

### What does `Kind("sat")` return, and why?

```go
func Kind(day string) string {
    switch day {
    case "sat":
    case "sun":
        return "weekend"
    }
    return "weekday"
}
```

**Answer.** `"weekday"`. The `"sat"` case matches and runs its body, which is empty; the `switch` then ends. Go never falls into the next case implicitly. `case "sat", "sun":` handles both.

### How many lines does this count for `[]string{"a", "END", "b"}`?

```go
func CountUntilEnd(lines []string) int {
    count := 0
    for _, line := range lines {
        switch line {
        case "END":
            break
        default:
            count++
        }
    }
    return count
}
```

**Answer.** `2`. The `break` leaves only the `switch`, so the loop continues to `"b"` and counts it. The intended answer, 1, needs `return count` or a labelled `break` in the `"END"` case.

## Explain-back

- Explain the scope of variables declared in an `if` initialiser, and why that scope is useful.
- Explain why Go's `switch` needs no `break`, what an empty case does, and when you would use `fallthrough`.
- Explain how to stop a loop from inside a `switch`, and why a plain `break` does not.

## Review

- immediate: From memory, write a function that classifies HTTP status codes with a tagless `switch`.
- 1d: Predict the result of three `switch` statements with empty cases, multiple values and `fallthrough`.
- 7d: Explain to a TypeScript developer the two `switch` behaviours that differ in Go, with the bug each one prevents or causes.
- 30d: Review Go code you have written for `break` statements inside `switch` inside loops.
