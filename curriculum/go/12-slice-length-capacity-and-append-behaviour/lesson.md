---
id: go-12
title: Slice length, capacity, and append behaviour
minutes: 60
prerequisites: [go-11]
status: draft
---

## Objectives

- Explain `len` and `cap`, and predict when `append` writes into the existing backing array and when it allocates a new one.
- Preallocate with `make([]T, 0, n)` and know the difference from `make([]T, n)`.
- Use the full slice expression `s[low:high:max]` to stop `append` from writing into shared spare capacity.
- Filter, insert and remove elements in place, and explain who can observe the change.
- Measure allocations in a test with `testing.AllocsPerRun`.

## Recall before reading

- From lesson 11: what three things does a slice header contain, and what does `b := a` copy?
- From lesson 10: why must a function that appends to a slice parameter return the result?
- From lesson 11: when does `s[low:high]` panic?

## Why this matters

`append` is the most used function in Go, and it behaves in two different ways depending on a number you usually cannot see: the slice's **capacity**. When there is room, `append` writes into the existing backing array — fast, but visible to every other slice sharing that array. When there is no room, it copies everything into a new array — safe, but an allocation. Bugs from the first case are intermittent, because they depend on capacities that change with input sizes. Performance problems from the second appear only under load. Knowing exactly what `append` does lets you write code that is both correct and predictable.

## Explanation

### Length and capacity

```go
s := make([]int, 3, 10)
fmt.Println(len(s), cap(s))   // 3 10: three usable elements, room for ten
s = s[:5]                     // re-slicing up to cap is allowed: [0 0 0 0 0]
t := s[2:]                    // len 3, cap 8: capacity counts from the slice's start to the array's end
```

`len` is how many elements the slice shows; `cap` is how many the backing array holds from the slice's first element onward. You can re-slice up to `cap`, but indexing beyond `len` panics.

### What `append` does

```go
s := make([]int, 0, 2)
s = append(s, 1)       // len 1, cap 2: written into the existing array
s = append(s, 2)       // len 2, cap 2: still the same array
s = append(s, 3)       // full: allocates a larger array, copies 1 and 2, then writes 3
```

`append(s, values...)`:

1. if `len(s) + len(values) <= cap(s)`, writes into `s`'s backing array after `len(s)` and returns a longer slice of the **same** array;
2. otherwise allocates a new array (Go grows capacity geometrically: roughly doubling for small slices, by smaller factors for large ones — never depend on the exact numbers), copies, appends and returns a slice of the **new** array.

Either way, the original `s` variable is unchanged — `append` returns the slice to use. Discarding the result is a compile error: *append(s, x) (value of type []int) is not used*.

### The shared-capacity trap

```go
base := make([]int, 1, 4)
a := append(base, 10)     // writes base's array at index 1
b := append(base, 20)     // writes the same place
fmt.Println(a[1], b[1])   // 20 20
```

`a` and `b` are both views of `base`'s array. Had `base` been full (`len == cap`), both appends would have allocated, and the code would have worked — which is why this bug comes and goes.

### The full slice expression

```go
a := append(base[:len(base):len(base)], 10)
```

`s[low:high:max]` creates a slice whose capacity is `max - low`. Setting `max` to `high` means "no spare capacity", so the next `append` must allocate. Use it when you hand out or extend a slice whose spare capacity someone else may use.

### Preallocation

```go
out := make([]Result, 0, len(inputs))   // empty, room for all results: one allocation
for _, in := range inputs {
    out = append(out, process(in))
}
```

`make([]T, n)` is different: it has **length** `n`, filled with zero values. Appending to it adds after those zeros. Choose one style: `make(…, 0, n)` with `append`, or `make(…, n)` with `out[i] = …`.

### Working in place

```go
// filter without allocating: the write index never overtakes the read index
kept := values[:0]
for _, v := range values {
    if keep(v) { kept = append(kept, v) }
}

// remove index i, keeping order
values = append(values[:i], values[i+1:]...)   // or slices.Delete(values, i, i+1)
```

In-place operations overwrite the caller's backing array. That is fine when the function documents it and the caller does not keep the old slice; otherwise clone first. `slices.Insert`, `slices.Delete`, `slices.Grow` and `slices.Clip` (which removes spare capacity) cover the common cases.

### Measuring

```go
allocs := testing.AllocsPerRun(100, func() { _ = Build(1000) })
```

`testing.AllocsPerRun` runs a function repeatedly and reports the average number of heap allocations per run. It turns "this should not allocate" into a test.

## Worked example

**Task.** Split a batch of jobs into "ready" and "waiting" without allocating more than necessary, and without the two results interfering.

```go
func Partition(jobs []Job) (ready, waiting []Job) {
    ready = make([]Job, 0, len(jobs))
    waiting = make([]Job, 0, len(jobs))
    for _, j := range jobs {
        if j.Ready() {
            ready = append(ready, j)
        } else {
            waiting = append(waiting, j)
        }
    }
    return slices.Clip(ready), slices.Clip(waiting)
}
```

**Reasoning.**

- Each result gets its own array, preallocated for the worst case, so no `append` reallocates.
- The input is not modified, so the caller can keep using `jobs`.
- `slices.Clip` sets each result's capacity to its length, so a caller who appends to `ready` cannot write into memory that will be reused later. The capacity beyond the length stays allocated but becomes unreachable through these slices.

## Guided practice

1. In the challenge, write `Squares` with `make([]int, n)` and `append` first, run the tests, and read the failure. Then fix it.
2. Write `Filter` with `values[:0]`. Why is it safe to write into the same array that you are reading?
3. Write `Extend` without the full slice expression and predict which test fails, before running it.

## Common mistakes

- **Discarding `append`'s result.** It does not compile; and assigning it to a different variable leaves the original unchanged.
- **`make([]T, n)` followed by `append`.** You get `n` zeros first.
- **Appending to a shared slice with spare capacity.** Results overwrite each other.
- **Keeping a sub-slice while appending to the parent.** The sub-slice may or may not see later changes.
- **Assuming capacity growth numbers.** They differ between Go versions and sizes.
- **Filtering in place when the caller still needs the input.**

## Cross-language connection

TypeScript's `array.push` always changes the array in place, and arrays are never views of each other, so there is no shared-capacity trap — but there is no way to preallocate precisely either. Rust's `Vec` has `len` and `capacity` like a Go slice, and `push` may reallocate, but the borrow checker makes the Go trap impossible: while a slice `&v[..]` exists, `v.push(...)` does not compile (Rust lessons 9 and 16), because reallocation would leave the slice pointing at freed memory. Go makes the same situation safe from crashes through garbage collection, and leaves the data-sharing question to you.

## Trace before running

### What does this print?

```go
s := make([]int, 2, 3)
a := append(s, 1)
b := append(s, 2)
c := append(a, 3)
fmt.Println(a, b, c, len(c), cap(c) >= 4)
```

**Answer.** `[0 0 2] [0 0 2] [0 0 2 3] 4 true`. `s` has room for one more element, so `a` and `b` both write index 2 of the same array; `b`'s write happens last, so both show `2`. `a` is full (len 3, cap 3), so `append(a, 3)` allocates a new array for `c`, copying `[0 0 2]` first.

### What does this print?

```go
func addAll(dst []string, src []string) {
    dst = append(dst, src...)
}

names := make([]string, 0, 10)
addAll(names, []string{"a", "b"})
fmt.Println(len(names), names[:2])
```

**Answer.** `0 [a b]`. Inside `addAll`, `append` writes into `names`' spare capacity, but the caller's `names` still has length 0. Re-slicing to `[:2]` within the capacity reveals the written values. The function should return the slice.

## Explain-back

- Explain the two things `append` can do, and what decides which one happens.
- Explain the full slice expression and the bug it prevents.
- Explain why `make([]int, n)` followed by `append` is a mistake, and the two correct alternatives.

## Review

- immediate: Write `Filter` in place and `Extend` with a full slice expression, and say who can observe each one's effects.
- 1d: Trace `append` on slices with `len < cap` and `len == cap`.
- 7d: Explain to a Rust developer why the shared-capacity bug compiles in Go and not in Rust.
- 30d: Find a loop in your Go code that appends without preallocating, and measure it with `testing.AllocsPerRun`.
