---
id: go-08
title: Function values and closures
minutes: 60
prerequisites: [go-07]
status: draft
---

## Objectives

- Store functions in variables, pass them as arguments and return them from functions, using function types such as `func(int) bool`.
- Write closures that capture and update variables from the enclosing function, and predict what they see.
- Explain that closures capture **variables**, not values, and use this to build counters, caches and configuration.
- Recognise that a `nil` function value panics when called, and guard optional callbacks.
- Read Go's error when a function's signature does not match the function type expected.

## Recall before reading

- From lesson 1: what does a Go function signature list, and how are multiple results written?
- From lesson 7: since Go 1.22, what does each iteration of a `for` loop get for its loop variables?
- From lesson 4: what is the zero value of a function type?

## Why this matters

Functions as values let you separate *what to do* from *when and how often to do it*: sorting with a custom comparison, retrying an operation, registering an HTTP handler, filtering with a predicate. Closures add memory: a returned function can keep its own counter, cache or settings without a global variable. Go's standard library leans on both — `sort.Slice`, `http.HandlerFunc`, `strings.Map`, `slices.IndexFunc`. Their pitfalls are few but sharp: a closure that unexpectedly shares a variable, state that is reset on every call because it was declared in the wrong place, and the `nil` function that panics.

## Explanation

### Function types

```go
type Predicate func(int) bool

func Count(values []int, match Predicate) int {
    n := 0
    for _, v := range values {
        if match(v) {
            n++
        }
    }
    return n
}

isEven := func(n int) bool { return n%2 == 0 }   // a function literal
Count([]int{1, 2, 4}, isEven)                     // 2
```

A function type lists parameter and result types. Any function with exactly that signature can be used — a named function, a method value or a literal. Signatures must match **exactly**; Go does not convert `func(int) string` into `func(int) int`, and the error says so: *cannot use strconv.Itoa (value of type func(i int) string) as func(int) int value in argument to Map*.

### Closures capture variables

A function literal can use variables from the function around it. It does not copy their values; it refers to the **variables themselves**, which stay alive as long as the closure does.

```go
func NewCounter() func() int {
    count := 0                 // lives on after NewCounter returns
    return func() int {
        count++                // updates the captured variable
        return count
    }
}

next := NewCounter()
next(); next()                 // 1, 2
other := NewCounter()          // a new, independent count
other()                        // 1
```

Where the variable is declared decides how long the state lasts. Declared inside the returned function, it is created afresh on every call and the counter would always return 1.

### Several closures can share one variable

```go
func Toggle() (flip func(), on func() bool) {
    state := false
    return func() { state = !state }, func() bool { return state }
}
```

Both closures see the same `state`. This is how a function can return a small object-like API without defining a type.

### Capturing a variable that changes later

```go
limit := 10
above := func(n int) bool { return n > limit }
limit = 100
above(50)          // false: the closure reads limit when it runs, and limit is now 100
```

In loops this matters when a closure captures a variable declared *outside* the loop and reassigned on each iteration: every closure shares that one variable and sees its final value. Since Go 1.22, variables declared *by* the `for` statement (`for _, l := range limits`) are new on each iteration, so capturing `l` gives each closure its own value.

### `nil` functions

The zero value of a function type is `nil`. Calling a `nil` function panics: *invalid memory address or nil pointer dereference*. Optional callbacks need a check:

```go
if onDone != nil {
    onDone(len(items))
}
```

## Worked example

**Task.** A rate-limited logger: it passes at most `n` messages to an output function, then counts the ones it dropped.

```go
func Limited(n int, output func(string)) (log func(string), dropped func() int) {
    sent, skipped := 0, 0
    log = func(message string) {
        if sent >= n {
            skipped++
            return
        }
        sent++
        output(message)
    }
    dropped = func() int { return skipped }
    return log, dropped
}
```

**Reasoning.**

- `sent` and `skipped` are declared in `Limited`, so they survive between calls and are shared by both returned closures.
- `output` is a function value supplied by the caller — the logger does not care whether it prints, collects messages in a test, or sends them over the network.
- Named results (`log`, `dropped`) document what the two functions are. Each call to `Limited` creates new variables, so two loggers never share counts.

## Guided practice

1. In the challenge, write `Counter` so that `next` and `reset` share one variable. Where must that variable be declared?
2. Write `Memoize` with a map captured by the returned function. Predict how many times the wrapped function runs for the inputs `2, 3, 2, 2`.
3. Write `Compose` for zero functions first. What should composing nothing return?

## Common mistakes

- **Declaring closure state inside the closure.** It resets on every call; declare it in the enclosing function.
- **Capturing a variable that is reassigned before the closure runs.** The closure sees the latest value; capture a per-iteration variable or copy the value into a new variable first.
- **Calling an optional callback without checking for `nil`.** It panics.
- **Expecting Go to adapt signatures.** Wrap the function: `func(v int) int { return len(strconv.Itoa(v)) }`.

## Cross-language connection

TypeScript closures capture variables the same way — a counter returned from a function works identically — and `let` in a `for` loop is per-iteration, matching Go 1.22. TypeScript, however, lets a callback ignore parameters it does not need (TypeScript lesson 7), while Go requires the exact signature. Rust closures also capture their environment, but the capture mode — by reference, by mutable reference or by move — is part of the closure's type and checked by the borrow checker (Rust lesson 25), so the "shared variable surprise" is caught at compile time there.

## Trace before running

### What does this print?

```go
func main() {
    var fs []func() int
    x := 1
    for i := 0; i < 3; i++ {
        fs = append(fs, func() int { return x * i })
        x *= 10
    }
    for _, f := range fs {
        fmt.Print(f(), " ")
    }
}
```

**Answer.** `0 1000 2000`. Since Go 1.22, each iteration has its own `i` (0, 1, 2), but `x` is a single variable declared outside the loop. When the closures run, `x` is 1000 for all of them: `1000*0`, `1000*1`, `1000*2`.

### What happens when this runs?

```go
type Hooks struct{ Before, After func() }

func Run(h Hooks, work func()) {
    h.Before()
    work()
    if h.After != nil {
        h.After()
    }
}

Run(Hooks{After: func() { fmt.Println("done") }}, func() { fmt.Println("working") })
```

**Answer.** It panics before printing anything: `h.Before` is `nil` (the zero value), and calling a `nil` function causes *invalid memory address or nil pointer dereference*. `After` is guarded; `Before` is not.

## Explain-back

- Explain what "a closure captures variables, not values" means, with an example where the difference changes the output.
- Explain where to declare state so that a returned function remembers it between calls, and what happens if it is declared inside the function literal.
- Explain why calling an optional function parameter needs a `nil` check.

## Review

- immediate: Write `NewCounter` from memory and predict the output of two independent counters.
- 1d: Predict the output of three closures created in a loop, with and without a variable declared outside the loop.
- 7d: Explain to a TypeScript developer which closure behaviour is the same in Go and which signature rule is stricter.
- 30d: Find an optional callback in code you have written and check that it is guarded against `nil`.
