---
id: go-04
title: Built-in types and zero values
minutes: 55
prerequisites: [go-03]
status: draft
---

## Objectives

- Name Go's built-in types — booleans, sized integers, `byte`, `rune`, floats and strings — and state the zero value of each, including `nil` for slices, maps and pointers.
- Explain why Go never converts between numeric types implicitly, and write explicit conversions.
- Distinguish bytes from runes in strings, and count characters correctly.
- Design data so that the zero value is useful, and recognise the one zero value that panics on use: writing to a `nil` map.

## Recall before reading

- From lesson 3: what value does `var count int` hold, and why is that useful?
- From the TypeScript track: what is the difference between `undefined` and `null`? Does Go need either?
- How many bytes does the string `"é"` take in UTF-8? How many characters is it?

## Why this matters

Go has no `undefined` and no uninitialised memory: every variable starts at its type's **zero value**. That single rule removes a class of bugs, and idiomatic Go leans on it — a zero `sync.Mutex` is ready to lock, a zero `bytes.Buffer` is ready to write, a `nil` slice is ready to append to. But zero values are also where Go surprises newcomers: a missing map key silently reads as `0`, a `nil` map panics on write, and `len` of a string counts bytes. Combined with Go's refusal to mix `int` and `int64` without a conversion, these rules shape how you design every struct and function.

## Explanation

### The built-in types and their zero values

| Type | Examples | Zero value |
|---|---|---|
| `bool` | `true` | `false` |
| integers | `int`, `int8`…`int64`, `uint`…`uint64`, `uintptr` | `0` |
| `byte` | alias for `uint8` | `0` |
| `rune` | alias for `int32`, a Unicode code point | `0` |
| floats | `float32`, `float64` | `0` |
| `string` | `"hello"` | `""` |
| pointers, slices, maps, channels, functions, interfaces | | `nil` |
| structs | | every field at its zero value |
| arrays | `[3]int` | every element at its zero value |

`int` is 64 bits on all common platforms today, but its size is platform-dependent by definition. Use `int` for counts and indexes, and sized types (`int64`, `uint32`) when a format, protocol or storage size requires them.

### No implicit numeric conversions

```go
var count int = 3
var price int64 = 250
total := count * price          // compile error: mismatched types int and int64
total := int64(count) * price   // OK
avg := float64(total) / float64(count)
```

Every conversion is visible in the code. Converting a float to an integer truncates toward zero; converting to a smaller integer type keeps the low bits. Go integers **wrap silently** on overflow at runtime — there is no panic, unlike Rust's debug builds. Untyped constants (lesson 3) are the exception: `price * 2` works because `2` adapts to `int64`.

### Strings, bytes and runes

A Go string is an immutable sequence of **bytes**, conventionally UTF-8.

```go
s := "héllo"
len(s)                          // 6 — bytes
utf8.RuneCountInString(s)       // 5 — characters (code points)
s[1]                            // 0xc3 — a byte, not 'é'
for i, r := range s { ... }     // r is a rune; i is the byte offset
[]rune(s)[1]                    // 'é'
```

Indexing and slicing a string work on bytes, so `s[0:1]` on a string beginning with `É` cuts a character in half. `range` over a string decodes runes.

### Making zero values useful

A well-designed Go type works without a constructor:

```go
var b strings.Builder   // ready to use
b.WriteString("hi")

type Settings struct {
    Verbose       bool    // zero: quiet
    DisableRetry  bool    // zero: retries enabled
    Name          string  // zero: callers substitute a default
}
```

Naming the boolean `DisableRetry` rather than `EnableRetry` makes `Settings{}` mean "the sensible default". When zero cannot be the default — a timeout of 0 would mean "no time at all" — document the substitution or require a constructor.

### Maps: read-safe, write-unsafe when nil

```go
var counts map[string]int     // nil
fmt.Println(counts["x"])      // 0: reading a nil map is fine
counts["x"]++                 // panic: assignment to entry in nil map

counts = make(map[string]int) // or map[string]int{}
counts["x"]++                 // OK
```

A missing key reads as the value type's zero value. To tell "missing" from "present and zero", use the two-value form: `n, ok := counts["x"]`.

### Slices: nil is fine

A `nil` slice has length 0, can be ranged over and can be appended to: `var ids []int; ids = append(ids, 1)` works. (JSON encoding is the visible difference: a nil slice encodes as `null`, an empty one as `[]`.)

## Worked example

**Task.** Count how many times each word appears, case-insensitively.

```go
func WordCounts(words []string) map[string]int {
    counts := make(map[string]int, len(words))
    for _, w := range words {
        counts[strings.ToLower(w)]++
    }
    return counts
}
```

**Reasoning.**

- `make` creates a non-nil map; the capacity hint avoids regrowing. Returning a non-nil map also lets callers write to the result safely.
- `counts[key]++` relies on the zero value: the first time a key appears, the read returns `0`, then the increment stores `1`. No "if missing, initialise" branch is needed.
- For a `nil` or empty input, the function still returns an empty, usable map — the zero-length case needs no special code.

## Guided practice

1. In the challenge, write `TotalValue` naively as `it.Quantity * it.PriceCents` and read the compile error. Decide which operand to convert, and why converting the result instead would be wrong.
2. Implement `CountByName` with `var counts map[string]int` first; run the tests and read the panic. Then fix it with `make`.
3. Before implementing `RuneLength`, predict `len("héllo")` and the rune count.

## Common mistakes

- **Writing to a nil map.** Create maps with `make` or a literal.
- **`len(s)` as a character count.** It counts bytes; use `utf8.RuneCountInString` or `range`.
- **Slicing strings by byte index for "characters".** It can split a multi-byte character.
- **Converting after an overflowing operation.** `int64(a * b)` multiplies in the narrower type first.
- **Fields whose zero value is dangerous.** Prefer names and types where the zero value is a safe default.

## Cross-language connection

TypeScript represents absence with `undefined` and `null`; Go replaces both with zero values, and expresses "absent" with `ok` booleans, `nil` pointers or `error` results. Rust has neither `undefined` nor default zero values: a variable must be initialised before use, and absence is `Option<T>`. Go and Rust both separate bytes from characters in strings — Rust's `.len()` counts bytes and `.chars()` iterates Unicode scalar values, just like Go's `len` and `range`.

## Trace before running

### What does this program print?

```go
package main

import "fmt"

type Config struct {
    Name    string
    Retries int
    Tags    []string
    Limits  map[string]int
}

func main() {
    var c Config
    fmt.Println(c.Name == "", c.Retries, c.Tags == nil, len(c.Tags), c.Limits["x"])
    c.Tags = append(c.Tags, "a")
    fmt.Println(len(c.Tags))
    c.Limits["x"] = 1
    fmt.Println("done")
}
```

**Answer.** `true 0 true 0 0`, then `1`, then the program panics with *assignment to entry in nil map* before printing `done`. Reading a nil map and appending to a nil slice are both fine; writing to a nil map is not.

### What does this print?

```go
s := "Ünïcode"
fmt.Println(len(s), utf8.RuneCountInString(s), s[0:1] == "Ü")
```

**Answer.** `9 7 false`. `Ü` and `ï` take two bytes each in UTF-8, so the byte length is 9 while there are 7 runes. `s[0:1]` is only the first byte of `Ü`, which is not a valid character on its own.

## Explain-back

- Explain what a zero value is, list the zero values of five types, and give an example of a type designed so that its zero value is useful.
- Explain why `count * price` fails to compile when the types are `int` and `int64`, and how Go's approach differs from TypeScript's.
- Explain the difference between bytes and runes, and when `len(s)` is the wrong function.

## Review

- immediate: From memory, write a word-count function that relies on map zero values, and say what happens if the map is not created with `make`.
- 1d: Write the zero values of `bool`, `float64`, `string`, `[]int`, `map[string]int`, `*int` and a struct with three fields.
- 7d: Explain to a TypeScript developer how Go represents "missing" without `undefined`.
- 30d: Review a Go struct you wrote and check whether its zero value is safe to use.
