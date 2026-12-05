---
id: go-07
title: Loops and control flow
minutes: 60
prerequisites: [go-06]
status: draft
---

## Objectives

- Write Go's single loop keyword, `for`, in its four forms: three-clause, condition-only, infinite, and `range`.
- Predict what `range` yields for slices, strings (byte offsets and runes), maps (unordered) and integers.
- Explain why assigning to a `range` value variable does not change the slice, and modify elements through their index instead.
- Use `continue` and labelled `continue`/`break` to control nested loops.
- Recognise off-by-one bounds that panic with *index out of range*.

## Recall before reading

- From lesson 4: what is the difference between a `byte` and a `rune`? What does `len` return for a string?
- From lesson 6: what does `break` inside a `switch` inside a loop leave?
- From lesson 3: what does `:=` in a `for` clause declare, and where is it visible?

## Why this matters

Almost every Go function that processes data contains a `for` loop, and Go has only that one keyword. The forms are simple, but `range` hides decisions you must know about: it copies each element into the loop variable, it walks strings by UTF-8 character rather than by byte, and it visits map entries in a deliberately random order. Each of these produces code that compiles and passes a quick test with simple data, then misbehaves with accented text, larger maps, or code that expects the slice to change.

## Explanation

### Four shapes of `for`

```go
for i := 0; i < len(items); i++ { }   // three clauses: init; condition; post
for remaining > 0 { }                 // condition only — Go's "while"
for { }                               // infinite; leave with break or return
for i, item := range items { }        // range over a collection
```

Go has no `while` or `do`; the condition-only `for` replaces them. Since Go 1.22, `for i := range 10` counts from 0 to 9, and each iteration gets a fresh copy of the loop variables (this matters for closures, lesson 8).

### What `range` yields

| Ranging over | First value | Second value |
|---|---|---|
| slice or array | index | a **copy** of the element |
| string | **byte offset** where the character starts | the **rune** (decoded UTF-8 character) |
| map | key | a copy of the value — **in random order** |
| integer `n` | 0 … n−1 | — |

Either value can be dropped: `for i := range items` (index only) or `for _, item := range items` (value only). A declared but unused loop variable is a compile error, like any other local variable.

### The value is a copy

```go
prices := []int{100, 250}
for _, p := range prices {
    p = p * 2         // changes the copy; prices is unchanged
}
for i := range prices {
    prices[i] *= 2    // changes the element itself
}
```

The compiler and `go vet` accept the first loop — the assignment is legal — so this mistake shows up only in results. Write through the index whenever the loop should change the collection.

### Strings: bytes versus runes

```go
s := "café"
fmt.Println(len(s))          // 5: é is two bytes in UTF-8
for i, r := range s {
    fmt.Println(i, string(r)) // 0 c, 1 a, 2 f, 3 é   (no offset 4)
}
for i := 0; i < len(s); i++ {
    fmt.Println(s[i])         // five bytes: 99 97 102 195 169
}
```

Indexing a string gives bytes. Comparing a byte with a rune literal compiles whenever the literal fits in a byte — `s[i] == 'é'` compiles, because `'é'` is 233 — but it can never match, because `é` is stored as the two bytes 195 and 169. Range over the string to compare runes.

### Maps have no order

```go
for name, score := range scores { } // order changes from run to run
```

Go randomises map iteration on purpose, so programs cannot accidentally depend on it. For a stable order, collect the keys, sort them (`slices.Sort(keys)`), and range over the sorted slice.

### Nested loops and labels

```go
rows:
    for r, row := range grid {
        for _, cell := range row {
            if cell < 0 {
                continue rows      // skip to the next row
            }
        }
        return r                   // first row with no negatives
    }
```

Plain `continue` and `break` affect the innermost loop. A label names an outer loop so that `continue rows` or `break rows` targets it directly.

### Bounds

`for i := 0; i < len(s); i++` is the safe form. Code that reads `s[i+1]` needs `i < len(s)-1`, and `i <= len(s)` always reads one element too many. An out-of-range index **panics** at run time: *index out of range [3] with length 3*.

## Worked example

**Task.** Return the words that appear in every line, in alphabetical order.

```go
func CommonWords(lines [][]string) []string {
    if len(lines) == 0 {
        return nil
    }
    counts := map[string]int{}
    for _, line := range lines {
        seen := map[string]bool{}
        for _, word := range line {
            if seen[word] {
                continue           // count each word once per line
            }
            seen[word] = true
            counts[word]++
        }
    }
    var common []string
    for word, n := range counts {  // random order...
        if n == len(lines) {
            common = append(common, word)
        }
    }
    slices.Sort(common)            // ...so sort before returning
    return common
}
```

**Reasoning.**

- `continue` skips repeated words inside the inner loop only; the outer loop moves on to the next line as usual.
- Ranging over `counts` gives a different order each run, so the result is sorted — otherwise a test might pass once and fail the next time.
- No index is needed in any loop, so each uses `_` for it.

## Guided practice

1. In the challenge, write `RuneOffsets` by ranging over the string. Predict the offsets for `"naïve"` and `'v'` before running.
2. Write `ApplyDiscount` first with `for _, p := range prices`, run the tests and read the failure; then switch to the index form.
3. Write `FirstCleanRow` with a labelled `continue`. Could you write it without a label? What would you need instead?

## Common mistakes

- **Assigning to the `range` value variable** to change a slice. Use `items[i]`.
- **Indexing strings to find characters.** `s[i]` is a byte; range to get runes.
- **Depending on map order.** Sort the keys.
- **`<=` in a three-clause loop, or reading `s[i+1]` up to `len(s)-1`.** Both panic.
- **Unused loop variables.** Use `_` for the parts you do not need.

## Cross-language connection

TypeScript's `for...of` yields values and `for...in` yields keys (as strings, including inherited ones); Go's single `range` gives both, by position. TypeScript strings iterate by UTF-16 code unit with indexing but by code point with `for...of`; Go strings iterate by UTF-8 byte with indexing and by code point with `range` — the same idea with different encodings, so offsets do not carry over. Rust's `for x in v` consumes `v` unless you write `&v` (Rust lesson 6); Go's `range` never consumes anything, it copies each element.

## Trace before running

### What does this print?

```go
func main() {
    s := "añb"
    for i, r := range s {
        fmt.Print(i, ":", string(r), " ")
    }
    fmt.Println(len(s))
}
```

**Answer.** `0:a 1:ñ 3:b 4`. `ñ` takes two bytes (offsets 1 and 2), so `b` starts at offset 3, and the string's length in bytes is 4.

### What are `values` and `total` afterwards?

```go
values := []int{1, 2, 3}
total := 0
for i, v := range values {
    v *= 10
    values[i] += 1
    total += v
}
```

**Answer.** `values` is `[2 3 4]` and `total` is `60`. `v` is a copy taken before the body runs, so `v *= 10` affects only the copy (10, 20, 30, summed to 60), while `values[i] += 1` changes the slice itself.

## Explain-back

- Explain what `range` yields for a slice, a string and a map, and one mistake each one invites.
- Explain why `for _, p := range prices { p *= 2 }` compiles but has no effect on `prices`.
- Explain when you would use a labelled `continue`, and what plain `continue` would do instead.

## Review

- immediate: Write a loop that prints each rune of a string with its byte offset, and predict the offsets for a word with an accent.
- 1d: Rewrite three loops from memory using each `for` form.
- 7d: Explain to a TypeScript developer why Go map iteration order is random and how to get a stable order.
- 30d: Search your code for `range` loops that assign to the value variable.
