---
id: go-05
title: Operators and conversions
minutes: 55
prerequisites: [go-04]
status: draft
---

## Objectives

- Predict the results of integer division and remainder, including with negative operands, and of silent integer overflow.
- Write explicit conversions between numeric types, durations and strings, and know which ones truncate.
- Use `strconv` for number–string conversion, and explain why `string(65)` is `"A"` (and why `go vet` rejects it).
- Manipulate bit flags with `&`, `|`, `&^` and shifts.

## Recall before reading

- From lesson 4: what happens when you multiply an `int` by an `int64`?
- In TypeScript, what is `7 / 2`? What is `-7 % 2`?
- Name a bug you have seen that came from rounding, truncation or a unit mix-up (seconds versus milliseconds).

## Why this matters

Go's operators look like those of C, Java and JavaScript, but the rules underneath are stricter in some places and more permissive in others. Strict: no implicit conversions, so every unit change is visible. Permissive: integer division silently discards the remainder, and integer overflow silently wraps around — no exception, no panic. Most numeric bugs in Go services come from three places: dividing integers before converting to float, mixing raw integers with `time.Duration`, and converting numbers to strings with `string(n)`. All three are easy to write and easy to fix once you know what the operators actually do.

## Explanation

### Arithmetic

```go
7 / 2      // 3     — integer division truncates toward zero
-7 / 2     // -3
7 % 2      // 1
-7 % 2     // -1    — the remainder has the sign of the dividend
7.0 / 2    // 3.5   — float division (untyped constants adapt)
```

Because `-7 % 2` is `-1`, the test `n%2 == 1` is false for negative odd numbers. `n%2 != 0` works for both signs.

`++` and `--` are **statements**, not expressions: `x++` is fine, `y := x++` does not compile, and there is no prefix `++x`. Go has no ternary operator.

### Overflow wraps silently

```go
var small int8 = 127
small++               // -128, no error
var big uint32 = 0
big--                 // 4294967295
```

Choose types large enough for the values you expect, or check bounds before the operation. (Constant expressions are checked at compile time: `var x int8 = 200` is an error.)

### Conversions are explicit — and some truncate

```go
f := 3.99
i := int(f)                  // 3: truncates toward zero
r := int(math.Round(f))      // 4
avg := float64(total) / float64(count)   // convert BEFORE dividing
var b byte = byte(300)       // compile error: constant 300 overflows byte
n := 300
b = byte(n)                  // 44: low 8 bits, no error at runtime
```

### Durations are typed

`time.Duration` is an `int64` count of nanoseconds with its own type:

```go
timeout := 5 * time.Second             // OK: untyped constant × Duration
secs := 5
timeout = secs * time.Second           // compile error: mismatched types int and time.Duration
timeout = time.Duration(secs) * time.Second   // OK
```

`time.Duration(secs)` alone means *5 nanoseconds* — the multiplication by `time.Second` carries the unit.

### Numbers and strings

```go
string(rune(65))             // "A" — a rune is a code point
string(65)                   // "A" too, but go vet reports: conversion from int to string yields a string of one rune
strconv.Itoa(65)             // "65"
strconv.FormatInt(255, 16)   // "ff"
n, err := strconv.Atoi("42") // 42, nil
f, err := strconv.ParseFloat("1.5", 64)
fmt.Sprintf("%d items", n)   // formatting
```

`go test` runs a subset of `go vet` checks before the tests, including this one, so `string(n)` makes the test run fail.

### Bitwise operators

```go
const (
    FlagRead  uint8 = 1 << iota   // 0b001
    FlagWrite                     // 0b010
    FlagExec                      // 0b100
)
perms := FlagRead | FlagWrite     // set bits
perms&FlagWrite != 0              // test a bit
perms &^= FlagWrite               // clear a bit ("AND NOT")
perms ^ FlagExec                  // toggle
```

Note the precedence: `&` binds tighter than `!=` in Go (unlike C), so `perms&FlagWrite != 0` means `(perms & FlagWrite) != 0`.

### Comparison and logic

`==` and `!=` work on comparable types of the *same* type; `&&` and `||` short-circuit. There is no truthiness: `if count {}` does not compile — conditions must be `bool`.

## Worked example

**Task.** Split a bill of `totalCents` among `n` people so that the shares add up exactly, with any leftover cents going to the first people.

```go
func Split(totalCents int64, n int) ([]int64, error) {
    if n <= 0 {
        return nil, fmt.Errorf("cannot split among %d people", n)
    }
    count := int64(n)
    base, remainder := totalCents/count, totalCents%count
    shares := make([]int64, n)
    for i := range shares {
        shares[i] = base
        if int64(i) < remainder {
            shares[i]++
        }
    }
    return shares, nil
}
```

**Reasoning.**

- Integer division gives the base share and `%` gives exactly how many cents are left over; no floating point is involved, so nothing is lost to rounding. `Split(1000, 3)` gives `[334 333 333]`.
- `n` is converted to `int64` once, so every operation is between values of the same type.
- The guard comes first because `totalCents / 0` panics with *integer divide by zero*.

## Guided practice

1. Predict `Percent(1, 3)` and `Percent(2, 3)` before implementing it. Then implement it once with integer division and see which tests fail.
2. Write the flag helpers with `|`, `&` and `&^`; test them mentally with `0b101` and `0b010`.
3. In `SecondsToDuration`, try `time.Duration(seconds) * time.Second` with a fractional input and see why it fails; then convert via float.

## Common mistakes

- **Dividing integers before converting.** `float64(a / b)` has already lost the fraction.
- **`n%2 == 1` for oddness.** It fails for negative numbers.
- **`string(n)` for number formatting.** Use `strconv.Itoa` or `fmt.Sprintf`.
- **`time.Duration(n)` without a unit.** It is `n` nanoseconds.
- **Assuming overflow is reported.** Go integers wrap silently.

## Cross-language connection

TypeScript's `/` always produces a float (`7 / 2 === 3.5`) and `%` also takes the dividend's sign. Rust's integer division and remainder behave like Go's, but Rust panics on overflow in debug builds and rejects `as` conversions only where they are ambiguous — Go's `int(f)` and Rust's `f as i32` both truncate toward zero. The `time.Duration` pattern — a distinct type for a unit — is Go's lightweight version of the "newtype" idea that Rust uses heavily (Rust lesson 11).

## Trace before running

### What does this print?

```go
fmt.Println(7/2, -7/2, 7%3, -7%3, 7.0/2)
var b uint8 = 250
b += 10
fmt.Println(b)
```

**Answer.** `3 -3 1 -1 3.5`, then `4`. Integer division truncates toward zero; the remainder takes the dividend's sign; `7.0/2` is a float division of untyped constants. `250 + 10 = 260` wraps modulo 256 to `4`, silently.

### Which lines fail, and how?

```go
secs := 3
d1 := 3 * time.Second
d2 := secs * time.Second
s1 := strconv.Itoa(secs)
s2 := string(secs)
```

**Answer.** `d1` compiles (untyped constant times `Duration`). `d2` fails to compile: *mismatched types int and time.Duration*; write `time.Duration(secs) * time.Second`. `s1` is `"3"`. `s2` compiles but `go vet` (and therefore `go test`) reports *conversion from int to string yields a string of one rune* — at runtime it would be the control character U+0003, not `"3"`.

## Explain-back

- Explain integer division and remainder in Go, including negative operands, and the consequence for checking whether a number is odd.
- Explain why `secs * time.Second` does not compile and what the correct conversion means.
- Explain the difference between `string(n)`, `string(rune(n))` and `strconv.Itoa(n)`.

## Review

- immediate: From memory, write `Split(totalCents int64, n int)` using `/` and `%` with no floating point.
- 1d: Predict ten expressions mixing `/`, `%`, negative numbers and conversions.
- 7d: Explain to a TypeScript developer why Go makes them write `time.Duration(n) * time.Second`.
- 30d: Search Go code you know for `float64(a / b)` and `string(` conversions, and check each.
