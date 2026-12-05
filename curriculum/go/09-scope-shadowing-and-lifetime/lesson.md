---
id: go-09
title: Scope, shadowing, and lifetime
minutes: 55
prerequisites: [go-08]
status: draft
---

## Objectives

- Name Go's scopes — universe, package, file (imports), function and block — and find where any identifier is declared.
- Predict when `:=` in an inner block declares a new variable that shadows an outer one, especially with `err`.
- Recognise identifiers that shadow packages or built-ins (`strings`, `len`, `error`), and the errors that follow.
- Explain the difference between scope (where a name is visible) and lifetime (how long a variable exists), and why returning the address of a local variable is safe in Go.
- Avoid package-level state that leaks between calls.

## Recall before reading

- From lesson 3: when does `:=` declare a variable and when does it assign? What does *no new variables on left side of :=* mean?
- From lesson 6: where is a variable declared in an `if` initialiser visible?
- From lesson 8: how can a variable outlive the function call that created it?

## Why this matters

Lesson 3 introduced shadowing; this lesson is about the bugs it causes in real code. The most common one in Go is an `err` that is set inside a block and silently discarded, because `:=` created a new `err` there — a function then returns `nil` for a failure. Close behind are package-level variables that keep state from one call to the next, and local variables named after packages, which break every later use of that package. None of these involve unusual syntax. They come from not knowing exactly which variable a name refers to on a given line.

## Explanation

### Scopes, from outermost to innermost

| Scope | Declared by | Visible in |
|---|---|---|
| Universe | the language: `int`, `len`, `nil`, `true`, `error` | everywhere |
| Package | top-level `var`, `const`, `func`, `type` | every file of the package |
| File | `import` | that file only |
| Function | parameters and named results | the whole function body |
| Block | declarations inside `{ }`, `if`/`for`/`switch` clauses | that block and blocks inside it |

When a name is looked up, Go uses the **innermost** declaration. A declaration in an inner scope with the same name as an outer one *shadows* it for the rest of that inner scope.

### `:=` in an inner block declares new variables

```go
func Port(env map[string]string) (int, error) {
    port := 8080
    var err error
    if raw, ok := env["PORT"]; ok {
        port, err := strconv.Atoi(raw)   // NEW port and err, local to this block
        if err == nil && port > 65535 {
            err = fmt.Errorf("port %d out of range", port)
        }
    }                                     // the new variables end here
    return port, err                      // the outer ones: 8080 and nil, always
}
```

`:=` declares every variable on its left that is not already declared **in the same scope**. Inside the `if` block, neither `port` nor `err` is declared yet, so both are new. The code compiles because the inner variables are used. Write `=` when you mean to assign the outer variables:

```go
    if raw, ok := env["PORT"]; ok {
        port, err = strconv.Atoi(raw)
```

`go vet` does not report shadowing by default; the separate `shadow` analyzer does.

### Shadowing packages and built-ins

```go
import "strings"

func CleanAll(parts []string) []string {
    strings := make([]string, 0, len(parts))         // shadows the strings package
    for _, p := range parts {
        strings = append(strings, strings.TrimSpace(p)) // strings is a []string here
    }
    return strings
}
```

The compiler reports *strings.TrimSpace undefined (type []string has no field or method TrimSpace)* — and *"strings" imported and not used*, because no line can reach the package any more. The same happens with `len := 3` or `error := "x"`: legal declarations that hide the built-in for the rest of the scope. Do not name variables after packages or built-ins.

### Variables declared in a loop body end with each iteration

```go
for i, word := range words {
    if word == target {
        found := i       // declared and not used
        break
    }
}
return found             // undefined: found
```

Declare the variable before the loop if you need it after the loop — or `return i` from inside it.

### Scope is not lifetime

Scope is about names at compile time; lifetime is about how long the variable's memory exists at run time. A variable lives as long as something can still reach it:

```go
func NewTotal() *int {
    total := 0
    return &total        // safe in Go: total outlives the call
}
```

The compiler's *escape analysis* sees that `total` is still reachable after `NewTotal` returns and allocates it on the heap; the garbage collector frees it when nothing refers to it. (Rust rejects the equivalent code with E0515 — Rust lesson 8.) Closures (lesson 8) extend lifetimes the same way.

### Package-level state lives for the whole program

```go
var seen = map[string]bool{}    // created once, shared by every call

func Unique(words []string) []string { /* uses seen */ }
```

A package-level variable lives as long as the program. Any function that uses it for per-call work remembers results from earlier calls — and is unsafe when called from several goroutines at once. Per-call state belongs inside the function.

## Worked example

**Task.** Parse `key=value` lines into a map, reporting the first bad line with its number.

```go
func ParseConfig(lines []string) (map[string]string, error) {
    config := make(map[string]string)       // per call, not package-level
    for i, line := range lines {
        line = strings.TrimSpace(line)       // assigns the loop variable; no new declaration
        if line == "" || strings.HasPrefix(line, "#") {
            continue
        }
        key, value, ok := strings.Cut(line, "=")
        if !ok {
            return nil, fmt.Errorf("line %d: missing '='", i+1)
        }
        config[strings.TrimSpace(key)] = strings.TrimSpace(value)
    }
    return config, nil
}
```

**Reasoning.**

- `config` is created inside the function, so two calls never share entries.
- `line = ...` uses `=`, so it changes the existing per-iteration variable instead of declaring a second `line`.
- `key, value, ok :=` declares three new variables scoped to one iteration; nothing needs them afterwards.
- The error is returned immediately where it is detected, so no outer `err` variable exists to be shadowed.

## Guided practice

1. In the challenge, write `ParseOrder` with named results. Decide on each line whether you need `:=` or `=`, and say why.
2. In `Total`, every line's error must reach the caller. Where would an inner `:=` lose it?
3. Write `Tally` and return a copy of the counts. What could a caller do to your internal map if you returned it directly?

## Common mistakes

- **`x, err := f()` inside a block when `err` is declared outside.** It creates a new `err`; the outer one stays `nil`.
- **Naming variables after packages or built-ins.** The package becomes unreachable in that scope.
- **Using a variable declared inside a loop after the loop.** It does not exist there.
- **Package-level variables for per-call work.** State leaks between calls and across goroutines.
- **Assuming a pointer to a local is dangerous in Go.** It is safe; Go extends the variable's lifetime.

## Cross-language connection

TypeScript's `let` and `const` are block-scoped like Go's variables, and redeclaring in an inner block shadows the same way; ESLint's `no-shadow` rule plays the role of Go's `shadow` analyzer. Rust allows shadowing even in the *same* scope (`let x = x.trim();`, Rust lesson 2) and treats it as a deliberate idiom, while Go rejects a second `:=` of the same name in the same scope. On lifetime the languages differ completely: Go and TypeScript extend a variable's life with a garbage collector, whereas Rust's borrow checker rejects any reference that could outlive its value.

## Trace before running

### What does this return for `Load(map[string]string{"N": "x"})`?

```go
func Load(env map[string]string) (n int, err error) {
    n = 1
    if raw, ok := env["N"]; ok {
        n, err := strconv.Atoi(raw)
        if err != nil {
            return n, err
        }
    }
    return n, err
}
```

**Answer.** `0` and the parse error. Although `n, err :=` shadows both named results, the `return n, err` *inside* the block uses the inner variables, which hold `0` and the error. (Go even rejects a bare `return` there: *result parameter err not in scope at return* — exactly because of the shadowing.) For a valid number such as `"7"`, the function would return `1, nil`: the inner `n` is discarded when the block ends.

### What do the two calls print?

```go
var calls int

func Next() int {
    calls++
    return calls
}

func main() {
    calls := 10
    fmt.Println(Next(), calls)
    fmt.Println(Next(), calls)
}
```

**Answer.** `1 10` and then `2 10`. Inside `main`, `calls := 10` declares a local variable that shadows the package-level `calls`. `Next` sees only the package-level variable, which starts at 0.

## Explain-back

- Explain the difference between scope and lifetime, using a function that returns `&total`.
- Explain how `port, err := strconv.Atoi(raw)` inside an `if` block can make a function return `nil` for an error, and the one-character fix.
- Explain why a package-level map used for per-call work is a bug even in a single-goroutine program.

## Review

- immediate: Mark every declaration and every assignment in a 20-line function that handles errors in nested blocks.
- 1d: Find the shadowed `err` in three short functions.
- 7d: Explain to a Rust developer why returning a pointer to a local variable is safe in Go.
- 30d: Run the `shadow` analyzer on a Go project you have written and review each report.
