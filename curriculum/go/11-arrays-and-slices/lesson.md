---
id: go-11
title: Arrays and slices
minutes: 60
prerequisites: [go-10]
status: draft
---

## Objectives

- Distinguish arrays (`[N]T`, fixed length, values) from slices (`[]T`, views of an underlying array).
- Write slice expressions `s[low:high]` that stay in bounds, and predict what shares memory with what.
- Choose deliberately between a view and a copy, using `copy` and `slices.Clone`.
- Explain the difference between a `nil` slice and an empty slice, and when it matters.
- Use the standard `slices` package for comparison, search, sorting and reversal.

## Recall before reading

- From lesson 10: when a function receives a slice, which changes does the caller see?
- From lesson 7: what does `for i, v := range values` give you in `i` and `v`?
- From lesson 4: what is the zero value of `[3]int`, and of `[]int`?

## Why this matters

Slices are Go's everyday sequence type: request bodies, query results, lines of a file, items in a queue. They are cheap to pass around because a slice is only a small header — a pointer to an underlying array, a length and a capacity — and many slices can share one array. That sharing is what makes slicing fast, and it is also the source of the most common Go data bugs: a "copy" that is really an alias, a sub-slice that keeps changing, or a slice expression that panics on short input. Lesson 12 covers how `append` grows slices; this lesson is about what a slice *is*.

## Explanation

### Arrays: fixed length, value semantics

```go
var grid [3][3]int              // nine zeroes
week := [7]string{"Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"}
copyOfWeek := week               // copies all seven strings
copyOfWeek[0] = "Monday"         // week[0] is still "Mon"
fmt.Println(len(week), week == copyOfWeek)   // 7 false
```

The length is part of the type: `[3]int` and `[4]int` are different types, and a function taking `[3]int` receives its own copy. Arrays of comparable elements can be compared with `==`. Arrays are useful for fixed-size data such as grids, hashes (`[32]byte`) and coordinates, and as the storage underneath slices.

### Slices: views of an array

```go
nums := []int{10, 20, 30, 40, 50}   // a slice literal creates an array and a slice of it
mid := nums[1:4]                    // [20 30 40]: elements 1, 2 and 3
mid[0] = 99                         // nums is now [10 99 30 40 50]
head, tail := nums[:2], nums[2:]    // omitted bounds mean 0 and len(nums)
```

`s[low:high]` includes `low` and excludes `high`, and it requires `0 <= low <= high <= cap(s)`. Out-of-range bounds **panic** at runtime with *slice bounds out of range* — Go never clips silently. A sub-slice shares the original's array: writes through one are visible through the other.

Slices cannot be compared with `==` (only with `nil`). Use `slices.Equal(a, b)`.

### Making slices and copying

```go
scores := make([]int, 5)            // length 5, all zero
names := make([]string, 0, 10)      // length 0, room for 10 (lesson 12)
dst := make([]int, len(src))
n := copy(dst, src)                 // copies min(len(dst), len(src)) elements; returns that count
clone := slices.Clone(src)          // the same, in one call
```

`b := a` copies the slice header, not the elements: `a` and `b` are two views of one array. When a function must not affect its caller's data, or a result must not change when the input does, make a copy.

### `nil` versus empty

```go
var a []int           // nil: no array at all
b := []int{}          // empty, not nil
fmt.Println(len(a), len(b), a == nil, b == nil)   // 0 0 true false
```

Both have length 0, and `range`, `len`, `append` and `slices.Equal` treat them alike. The difference shows when a slice is encoded: `encoding/json` writes `null` for a `nil` slice and `[]` for an empty one (lesson 24). Decide which one an API returns and document it.

### The `slices` package

Since Go 1.21, `slices` provides generic helpers: `Equal`, `Contains`, `Index`, `Sort`, `SortFunc`, `Reverse`, `Clone`, `Compact`, `Max` and more. `Sort` and `Reverse` work **in place**; clone first if the caller's order must survive.

### Multi-dimensional data

`[3][3]int` is one array of nine values. `[][]int` is a slice of slices: each row is a separate slice, rows may have different lengths, and each must be created:

```go
grid := make([][]int, rows)
for i := range grid {
    grid[i] = make([]int, cols)
}
```

## Worked example

**Task.** Return the most recent `n` log lines without letting the caller change the stored log.

```go
type Log struct{ lines []string }

func (l *Log) Recent(n int) []string {
    if n <= 0 {
        return []string{}
    }
    start := max(0, len(l.lines)-n)      // clip instead of panicking
    return slices.Clone(l.lines[start:])  // a copy, not a view of internal data
}
```

**Reasoning.**

- `len(l.lines)-n` is negative when there are fewer than `n` lines; `max(0, …)` keeps the slice expression in range.
- Returning `l.lines[start:]` directly would hand out a view of the log's internal array: a caller writing `recent[0] = ""` would rewrite history. `slices.Clone` makes the result independent.
- `[]string{}` for `n <= 0` keeps the result non-nil, so it encodes as `[]`.

## Guided practice

1. In the challenge, write `Window`. List the inputs that would make `values[start:start+size]` panic, and handle each before slicing.
2. Write `Chunk` first with `values[start:end]` only, run the tests, and read which test fails. Then add the copy.
3. Write `Rotate`. Where does the top-left cell go after a quarter turn clockwise, and the top-right?

## Common mistakes

- **Assuming `b := a` copies the elements.** It copies the header; use `slices.Clone`.
- **Slicing without checking bounds.** `s[1:len(s)-1]` panics for slices shorter than one element; `s[:n]` panics when `n > cap(s)`.
- **Comparing slices with `==`.** It does not compile; use `slices.Equal`.
- **Returning internal slices from a type.** Callers can change your data through them.
- **Forgetting that `slices.Sort` and `slices.Reverse` change their argument.**
- **Treating `[N]T` and `[]T` as interchangeable.** They are different types with different copying rules.

## Cross-language connection

In TypeScript, `array.slice(1, 4)` returns a **copy**, and out-of-range indexes are clipped; in Go, `s[1:4]` returns a **view** and out-of-range indexes panic. The same-looking operation has opposite sharing behaviour — do not carry the JavaScript intuition over. Rust has both shapes: `[T; N]` arrays are values like Go's, and `&[T]` slices (Rust lesson 10) are views like Go's, but a Rust slice borrows its data, so the compiler forbids changing the underlying `Vec` while a slice of it exists. Go allows that sharing and leaves it to you; Rust's growable `Vec` is covered in Rust lesson 16.

## Trace before running

### What does this print?

```go
a := [3]int{1, 2, 3}
b := a
s := a[:]
b[0] = 10
s[1] = 20
fmt.Println(a, b, s)
```

**Answer.** `[1 20 3] [10 2 3] [1 20 3]`. `b` is a copy of the array, so `b[0] = 10` changes only `b`. `s` is a slice of `a` itself, so `s[1] = 20` changes `a`.

### What happens here?

```go
func firstTwo(values []string) []string { return values[:2] }

fmt.Println(firstTwo([]string{"a", "b", "c"}))
fmt.Println(firstTwo([]string{"a"}))
```

**Answer.** It prints `[a b]`, then panics with *runtime error: slice bounds out of range [:2] with capacity 1*. A slice expression's upper bound may not exceed the capacity; Go does not clip. Use `values[:min(2, len(values))]`.

## Explain-back

- Explain the difference between `[3]int` and `[]int` when each is passed to a function and compared with `==`.
- Explain when `s[low:high]` panics, and how to write it so that it cannot.
- Explain why a type that stores a slice should usually return a copy from its getters.

## Review

- immediate: Write `Chunk` with copied groups, and explain why the copy is needed.
- 1d: Predict which variables change after `b := a` for an array and for a slice.
- 7d: Explain to a TypeScript developer why Go's `s[1:3]` and JavaScript's `a.slice(1, 3)` behave differently.
- 30d: Find a function in your Go code that returns an internal slice, and decide whether it should return a copy.
