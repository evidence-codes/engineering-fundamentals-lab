---
id: go-10
title: Pointers and mutation
minutes: 60
prerequisites: [go-09]
status: draft
---

## Objectives

- Take addresses with `&`, follow them with `*`, and explain what a pointer value contains.
- Decide when a function needs a pointer parameter to change its caller's data, and when slices and maps already allow it.
- Predict which values Go copies — integers, strings, arrays, and the slice or map *header* — and which data stays shared.
- Recognise the pointer bugs Go allows: dereferencing `nil`, pointing at a loop's copy instead of a slice element, and taking the address of a map element (rejected by the compiler).
- Explain why returning a pointer to a local variable is safe in Go.

## Recall before reading

- From lesson 7: in `for _, v := range values`, what is `v` — the element, or a copy?
- From lesson 4: what is the zero value of a pointer, a slice and a map?
- From lesson 9: why may a function return `&total` where `total` is a local variable?

## Why this matters

Go passes every argument by value: a function receives a copy. For an `int` or an array, that copy is independent, so changing it inside the function changes nothing outside. For a slice or a map, the copy is a small header that still refers to the same underlying data, so some changes show through and others — such as `append` growing the slice — do not. Pointers make sharing explicit: `*int` says "this function may change your integer". Knowing exactly what is copied explains most surprising Go behaviour around mutation, and the remaining pointer bugs (a `nil` dereference, a pointer to a temporary copy) are easy to recognise once you know to look for them.

## Explanation

### Addresses and dereferencing

```go
count := 3
p := &count       // p has type *int and holds count's address
*p = 10           // writes through the pointer: count is now 10
fmt.Println(count, *p, p != nil)   // 10 10 true
```

`&x` takes the address of a variable; `*p` reaches the value at that address, for reading or writing. Arithmetic on `p` itself is not allowed: `p *= 2` is *invalid operation: p *= 2 (mismatched types *int and untyped int)* — you meant `*p *= 2`. `new(int)` allocates a zero `int` and returns a pointer to it.

### Everything is passed by value

```go
func addOne(n int)           { n++ }          // changes the copy
func addOneVia(n *int)       { *n++ }         // changes the caller's variable
func reset(board [3]int)     { board[0] = 0 } // arrays are values: changes the copy
func resetVia(board *[3]int) { board[0] = 0 } // board[0] is shorthand for (*board)[0]
```

| Passed | What the function receives | Element changes visible to caller? | Growth (`append`) visible? |
|---|---|---|---|
| `int`, `string`, `[N]T` | an independent copy | no | — |
| `[]T` | a copy of the slice header (pointer, length, capacity) | **yes** | no |
| `map[K]V` | a copy of a reference to the map | **yes** (including new keys) | — |
| `*T` | a copy of the address | yes | — |

So `func Fill(values []int)` can set `values[i]`, but a function that appends must return the new slice (`values = append(values, x); return values`) or take `*[]T`.

### Pointers to slice elements, not to copies

```go
for _, v := range values {
    ptrs = append(ptrs, &v)        // address of the per-iteration copy
}
for i := range values {
    ptrs = append(ptrs, &values[i]) // address of the element itself
}
```

Since Go 1.22, each iteration's `v` is a distinct variable, so the first loop no longer gives every pointer the same address — but each pointer still points at a *copy*. Writing through it does not change `values`.

### Map elements are not addressable

```go
p := &prices["pen"]   // invalid operation: cannot take address of prices["pen"] (map index expression of type int)
```

A map may move its entries when it grows, so Go forbids pointers into it. Read, change and write back: `prices["pen"] -= 10`. When you need shared, changeable values in a map, store pointers (`map[string]*int`) — and then remember that a missing key gives a `nil` pointer.

### `nil` pointers

The zero value of a pointer is `nil`. Dereferencing it panics with *invalid memory address or nil pointer dereference*. Every pointer that might be `nil` — a missing map entry, an optional parameter, a field not yet set — needs a check before `*p`.

### Lifetime is not your problem; sharing is

Returning `&local` is safe: escape analysis moves the variable to the heap (lesson 9). What pointers add is **sharing**: two pieces of code holding the same pointer see each other's changes. That is the point when you want it, and a source of bugs when you do not — the same trade-off as with maps and slices.

## Worked example

**Task.** Parse an optional limit from text into the caller's variable, leaving it unchanged when the text is empty and reporting bad input.

```go
func ParseLimit(text string, limit *int) error {
    if limit == nil {
        return errors.New("limit must not be nil")
    }
    text = strings.TrimSpace(text)
    if text == "" {
        return nil                       // keep the caller's default
    }
    n, err := strconv.Atoi(text)
    if err != nil || n < 1 {
        return fmt.Errorf("limit %q must be a positive integer", text)
    }
    *limit = n                           // write only once the value is known to be good
    return nil
}

limit := 10
if err := ParseLimit(query, &limit); err != nil { /* … */ }
```

**Reasoning.**

- The pointer parameter lets the caller keep its default value and have it replaced only on success — a pattern used by `flag.IntVar` and `json.Unmarshal`.
- The `nil` check turns a would-be panic into an error the caller can handle.
- `*limit = n` happens after all validation, so a failed parse never leaves a half-written value.

## Guided practice

1. In the challenge, write `Swap` and call it in your head with `Swap(&a, &b)`. What would `func Swap(a, b int)` do instead?
2. Write `MaxPtr` so that the caller can change the largest element through the returned pointer. Which loop form gives you an element's address?
3. Write `AppendTo` with a `*[]string` parameter. Why can't `func AppendTo(dst []string, …)` make the caller's slice longer?

## Common mistakes

- **Operating on the pointer instead of the value.** `p *= 2` does not compile; `*p *= 2` does.
- **Expecting an array or `int` parameter to change the caller's value.** Pass a pointer.
- **Appending to a slice parameter and expecting the caller to see it.** Return the slice or pass `*[]T`.
- **`&v` of a `range` value.** It points at a copy; use `&values[i]`.
- **`&m[k]`.** Not allowed; write back with `m[k] = …`.
- **Dereferencing a pointer that may be `nil`.** Check first.

## Cross-language connection

TypeScript has no pointers: objects and arrays are always passed as references and primitives always as copies, so there is no way to let a function change a caller's `number` variable. Rust's `&mut i32` (Rust lesson 9) does what Go's `*int` does — but Rust also guarantees that nobody else is reading the value while it changes, and has no null references (absence is `Option`, Rust lesson 13). Go pointers can be `nil` and can be shared freely, so the checks that Rust's compiler performs are the programmer's responsibility in Go.

## Trace before running

### What does this print?

```go
func grow(s []int) {
    s[0] = 100
    s = append(s, 4)
    s[1] = 200
}

func main() {
    values := make([]int, 3, 3)
    grow(values)
    fmt.Println(values)
}
```

**Answer.** `[100 0 0]`. `s[0] = 100` writes to the shared backing array. The slice is full (length 3, capacity 3), so `append` allocates a new array, and `s` now refers to it; `s[1] = 200` changes only the new array, which the caller never sees.

### What does this print, or does it panic?

```go
counts := map[string]*int{}
n := 1
counts["a"] = &n
*counts["a"] += 1
fmt.Println(n)
*counts["b"] += 1
```

**Answer.** It prints `2`, then panics. `counts["a"]` is a pointer to `n`, so incrementing through it changes `n`. `counts["b"]` is missing, so the lookup returns the zero value `nil`, and dereferencing it panics with *invalid memory address or nil pointer dereference*.

## Explain-back

- Explain what Go copies when you pass an `int`, an array, a slice and a map to a function, and which changes the caller sees.
- Explain why `&v` in a `range` loop does not let you change the slice, and what to write instead.
- Explain why Go forbids `&m[k]`, and how to change a map value instead.

## Review

- immediate: Write `Swap(a, b *int)` and `ParseInto(text string, dest *int) error` from memory.
- 1d: Predict the output of a function that changes and appends to a slice parameter, for full and non-full slices.
- 7d: Explain to a TypeScript developer what a Go `*int` parameter makes possible.
- 30d: Search your Go code for `&v` inside `range` loops and check what each pointer is meant to change.
