---
id: go-03
title: Variables, constants, and short declarations
minutes: 55
prerequisites: [go-02]
status: draft
---

## Objectives

- Declare variables with `var` and with `:=`, and state exactly where each form is legal.
- Explain block scope and predict when `:=` creates a new, *shadowing* variable instead of assigning to an existing one.
- Define typed and untyped constants, and enumerations with `iota`.
- Read Go's "declared and not used" and "no new variables" errors as precise statements about scope.

## Recall before reading

- From lesson 1: a function returns `(int, error)`. How do you receive both values, and how do you ignore one of them?
- In TypeScript, what is the difference between `let` and `const`? Does Go's `const` mean the same thing?
- Have you ever had a bug where an inner variable hid an outer one with the same name? What made it hard to see?

## Why this matters

Go has two ways to declare a variable and one keyword for constants, and the rules between them are small but strict. The strictness is useful: an unused variable is a compile error, so dead code cannot hide. But one rule is famous for causing real production bugs — `:=` inside an `if` or `for` block declares a **new** variable that shadows the outer one, so an assignment you thought updated your result disappears at the end of the block. Knowing exactly when `:=` declares and when `=` assigns is the difference between reading Go fluently and debugging values that "should have changed".

## Explanation

### Two declaration forms

```go
var count int            // explicit type, zero value 0
var name = "Ada"         // type inferred: string
var (
    host    = "localhost"
    retries = 3
)

func main() {
    total := 0           // short declaration: inferred type, functions only
    host, port := "example.com", 443
}
```

- `var` works at package level and inside functions. Without an initialiser the variable gets its type's **zero value** (lesson 4).
- `:=` is a *short variable declaration*. It is only legal **inside functions** and always infers the type.
- At package level every statement must begin with a keyword (`var`, `const`, `func`, `type`, `import`), which is why `count := 0` outside a function is a *syntax* error.

### `:=` declares at least one new variable

```go
value, err := strconv.Atoi("12")
other, err := strconv.Atoi("34")   // legal: `other` is new, `err` is reused (assigned)
value, err := strconv.Atoi("56")   // error: no new variables on left side of :=
```

When at least one name on the left is new **in the current scope**, `:=` declares the new ones and assigns to the rest. The words "in the current scope" are where the trouble starts.

### Scope and shadowing

Each `{ }` block — function body, `if`, `for`, `switch` case — opens a new scope. A `:=` inside a block declares names *in that block*, even if the same names exist outside:

```go
limit := 10
if raw != "" {
    limit, err := strconv.Atoi(raw)  // NEW limit and err, local to the if block
    if err != nil {
        return 0, err
    }
    fmt.Println(limit)               // the inner limit
}
return limit, nil                    // still 10
```

The fix is to declare what is new and *assign* what already exists:

```go
limit := 10
if raw != "" {
    parsed, err := strconv.Atoi(raw)
    if err != nil {
        return 0, err
    }
    limit = parsed
}
```

`go vet` does not report shadowing by default; the compiler only complains when the shadowing variable is *unused*. Reading `:=` carefully is the primary defence.

### Unused variables and the blank identifier

An unused local variable is a compile error (`declared and not used: x`); an unused import is too. Package-level variables and function parameters are exempt. The blank identifier `_` discards a value explicitly: `_, err := strconv.Atoi(s)`.

### Constants

```go
const MaxRetries = 3                 // untyped integer constant
const Timeout = 2 * time.Second      // typed: time.Duration
const ratio float64 = 0.75           // explicitly typed
```

Constants are evaluated at compile time and may only hold numbers, strings, booleans and runes. An **untyped** constant has no fixed type until used, so `MaxRetries` works as an `int`, `int64` or `float64` without conversion — unlike a variable. Go's `const` is therefore not TypeScript's `const`: it is not "a variable that cannot be reassigned" but "a compile-time value". A slice or a struct cannot be a constant.

### Enumerations with `iota`

```go
type Level int

const (
    Debug Level = iota   // 0
    Info                 // 1
    Warn                 // 2
    Error                // 3
)
```

`iota` counts from 0 within a `const` block, and each line repeats the previous expression. Defining a named type (`Level`) makes the constants a distinct type, so a plain `int` variable cannot be passed where a `Level` is expected without a conversion.

## Worked example

**Task.** Read a worker count from an optional setting, defaulting to 4, with an upper bound.

```go
const (
    defaultWorkers = 4
    maxWorkers     = 64
)

func WorkerCount(setting string) (int, error) {
    workers := defaultWorkers
    if setting != "" {
        n, err := strconv.Atoi(setting)
        if err != nil {
            return 0, fmt.Errorf("worker count %q: %w", setting, err)
        }
        workers = n
    }
    if workers < 1 || workers > maxWorkers {
        return 0, fmt.Errorf("worker count %d out of range 1..%d", workers, maxWorkers)
    }
    return workers, nil
}
```

**Reasoning.**

- The limits are constants because they are known at compile time; untyped, so they compare with `int` without conversion.
- `workers := defaultWorkers` declares the result in the function scope.
- Inside the `if`, `n` and `err` are new, so `:=` is right — and `workers = n` *assigns* to the outer variable. Writing `workers, err := strconv.Atoi(setting)` there would compile and silently ignore the setting.
- The range check runs on both paths, so the default is validated by the same code as user input.

## Guided practice

1. In the challenge, write the `const` block with `iota` first and run the tests: the ordering tests should pass before any function is implemented.
2. Implement `ParseLevel` with a `switch` on the input; notice which variables need `:=` and which are only returned.
3. Deliberately write `level := Info` twice in the same scope, read the error, then change the second to `=`.

## Common mistakes

- **`:=` at package level.** Use `var`.
- **Shadowing in `if`/`for` blocks.** `x, err := ...` inside a block creates a new `x`; the outer one does not change.
- **Expecting `const` for slices, maps or structs.** Go constants are compile-time scalars and strings only.
- **Silencing "declared and not used" with `_ = x`.** It removes the symptom; the unused value usually means the logic is wrong.
- **Mixing a named type and its underlying type.** A `Level` and an `int` variable are different types; untyped constants convert implicitly, variables do not.

## Cross-language connection

TypeScript's `const` forbids reassignment of a binding that still holds a runtime value (even a mutable object); Go's `const` is a compile-time value and cannot hold objects at all. Rust's `let` is immutable by default and its *shadowing* with a new `let` is an intentional idiom (Rust lesson 2), whereas in Go shadowing via `:=` is usually accidental. The same word means different things in the three languages — compare the rules, not the keywords.

## Trace before running

### What does this program print?

```go
package main

import "fmt"

func main() {
    x := 1
    if true {
        x := 2
        x++
        fmt.Println("inner", x)
    }
    fmt.Println("outer", x)
}
```

**Answer.** `inner 3` then `outer 1`. The `x := 2` inside the `if` block declares a new `x` that shadows the outer one; `x++` changes the inner variable, which disappears at the end of the block.

### Which lines fail to compile, and with what message?

```go
package lab

const limit = 5
count := 0

func F() int {
    a, b := 1, 2
    a, b := 3, 4
    var unused int
    return a + b + limit
}
```

**Answer.** `count := 0` is a syntax error (*non-declaration statement outside function body*); use `var count int`. `a, b := 3, 4` fails with *no new variables on left side of :=*; use `=`. `var unused int` fails with *declared and not used: unused*. `limit` is fine: an untyped constant used as an `int`.

## Explain-back

- Explain exactly when `:=` declares a new variable and when it assigns to an existing one, including the role of scope.
- Explain the difference between Go's `const` and TypeScript's `const`, and what an untyped constant is.
- Describe how a shadowed `err` or result variable causes bugs, and the coding pattern that avoids it.

## Review

- immediate: From memory, write a function that parses an optional setting with a default, assigning (not shadowing) the outer variable.
- 1d: Write a `const` block with `iota` for four states, and predict each value.
- 7d: Find or write three snippets with `:=` inside `if` blocks and predict, before running, which variables change.
