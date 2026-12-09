---
id: go-00
title: Reading Go code
minutes: 75
prerequisites: []
status: draft
---

## Objectives

- Read a short Go file line by line and say what each line does, translating every construct into its TypeScript equivalent.
- Declare variables, constants, functions, slices and maps, and loop over them, using the syntax lessons 1 and 2 rely on.
- Use the handful of standard-library functions the first lessons use (`fmt`, `strings`, `strconv`, `errors`) without looking them up.
- Read a Go compiler error, including the two that surprise TypeScript developers most: unused variables and unused imports.
- Explain how an exercise in this lab is run: your `solution.go`, the hidden `_test.go` file next to it, and `go test`.

## Recall before reading

- In TypeScript, what is the difference between `let`, `const` and `var`? Which do you use for a value that never changes?
- In TypeScript, how do you write a function that takes a `string` and a `number` and returns a `string`? Where does the return type go?
- What does `for (const n of nums)` do, compared with `for (const i in nums)`? Which gives you the index?
- What does `parseInt("12abc", 10)` return in JavaScript? Why is that a problem when parsing user input?

## Why this matters

This lesson is a phrasebook, not a Go course. The Go track is written for developers who already program in JavaScript or TypeScript, so it does not re-teach what a variable or a loop is. What it must not do is make you guess at *syntax*. Lesson 1 is about functions and errors, but its examples also use `:=`, `for … range`, maps, `strings.Cut` and format verbs like `%q`. Each of those is explained here first, mapped to the TypeScript you already know, so that in lesson 1 you can think about the idea instead of decoding punctuation.

Later lessons go deep on each construct (lesson 3 on declarations, lesson 7 on loops, lessons 11–14 on slices and maps). Here you only need enough to **read** them confidently and write small functions.

## Explanation

### 1. The shape of a Go file

```go
package lab

import (
	"fmt"
	"strings"
)

// Greet returns a greeting for name.
func Greet(name string) string {
	return fmt.Sprintf("Hello, %s!", strings.TrimSpace(name))
}
```

| Go | TypeScript | Notes |
|---|---|---|
| `package lab` | (the file's module) | Every file starts by naming its package. All files in a folder share one package. Exercises in this lab use `package lab`. |
| `import ("fmt" "strings")` | `import * as fmt from "fmt"` | You then write `fmt.Sprintf`, `strings.TrimSpace` — always package name, dot, function. A single import can be written `import "fmt"`. |
| `// comment` | `// comment` | `/* … */` also works. A comment directly above a function documents it. |
| `func Greet(...)` | `export function Greet(...)` | A name starting with a **capital letter is exported** (public). `greet` would be private to the package. There is no `export` keyword. |
| no `;` | `;` | The compiler inserts semicolons at line ends, which is why `{` must stay on the same line as `func`, `if` and `for`. |
| tabs | your choice | `gofmt` formats all Go code the same way; the IDE does it for you. Do not fight it. |

### 2. Variables and constants

```go
var count int          // declared, holds its zero value 0
var name = "Ada"       // type inferred: string
total := 0             // short declaration: declare AND assign (inside functions only)
total = total + 5      // plain = assigns to a variable that already exists
const limit = 100      // constant, like a TS const of a literal
```

| Go | TypeScript |
|---|---|
| `x := 5` | `let x = 5` |
| `x = 6` | `x = 6` |
| `var x int` | `let x: number = 0` — Go fills in the **zero value** |
| `const pi = 3.14` | `const pi = 3.14` |

Read `:=` as "**new** variable". Using `:=` for a name that already exists in the same block is a compile error (`no new variables on left side of :=`); using `=` for a name that does not exist yet is also an error (`undefined: x`).

**Zero values.** Every Go variable always holds a value. If you do not assign one, it holds the zero value of its type: `0` for numbers, `""` for strings, `false` for `bool`, and `nil` for slices, maps, pointers and `error`. There is no `undefined`.

### 3. Types are written after the name

```go
var price float64 = 3.5
func Area(width, height float64) float64 { return width * height }
```

TypeScript writes `price: number`; Go writes `price float64` — same order, no colon. When neighbouring parameters share a type you can write it once: `width, height float64`.

| Go type | Means | TS equivalent |
|---|---|---|
| `int` | whole number (64-bit on the lab's machines) | `number` used as an integer |
| `float64` | decimal number | `number` |
| `string` | text (immutable) | `string` |
| `bool` | `true` / `false` | `boolean` |
| `[]int` | a **slice**: a growable list of `int` | `number[]` |
| `map[string]int` | a **map** from string keys to int values | `Map<string, number>` or `Record<string, number>` |
| `error` | a value describing a failure, or `nil` | (an `Error` you would `throw`) |

**No automatic conversions.** `int` and `float64` are different types, and Go never converts between them for you:

```go
quantity := 3
price := 2.5
total := price * float64(quantity) // float64(...) converts; price * quantity does not compile
measured := 7.9
whole := int(measured)             // 7: converting a float64 to int truncates toward zero
```

Integer division truncates too: `7 / 2` is `3`, but `7.0 / 2` is `3.5`. If you need a decimal result from two `int`s, convert **before** dividing: `float64(a) / float64(b)`.

### 4. Functions and multiple results

```go
func Divide(a, b int) (int, int) {   // returns two values
	return a / b, a % b
}

q, r := Divide(17, 5) // q is 3, r is 2
q2, _ := Divide(9, 4) // _ discards a value you do not need
```

A Go function can return several values — written as a list in parentheses. TypeScript would return a tuple `[number, number]` and destructure it; Go makes this a first-class feature. You must receive **all** of them (`q, r := …`); use `_` for any you want to ignore.

Results can also be **named**: `func split(s string) (key, value string, err error)`. The names document what each value means and start at their zero values. Lesson 1 covers when to use them.

### 5. `error`, `nil` and `if err != nil`

Go has no `throw`. A function that can fail returns an `error` as its **last** result, and `nil` ("nothing") means success:

```go
import (
	"errors"
	"fmt"
	"strconv"
)

func ParseAge(s string) (int, error) {
	n, err := strconv.Atoi(s)          // Atoi = "ASCII to integer"; fails on "12abc"
	if err != nil {
		return 0, fmt.Errorf("age %q is not a whole number", s)
	}
	if n < 0 {
		return 0, errors.New("age cannot be negative")
	}
	return n, nil
}
```

- `errors.New("message")` makes an error with fixed text.
- `fmt.Errorf("format", values…)` makes an error with formatted text (see §10 for the `%` verbs).
- The caller checks immediately: `age, err := ParseAge(input)` then `if err != nil { … }`. This is the most common line in Go, and lesson 1 is entirely about doing it well.
- `nil` is Go's "no value" for errors, slices, maps and pointers. It is close to TypeScript's `null`.

### 6. `if` and `switch`

```go
if n > 10 {
	fmt.Println("big")
} else if n > 0 {
	fmt.Println("small")
} else {
	fmt.Println("not positive")
}
```

No parentheses around the condition; braces are always required. Comparison is `==` and `!=` (there is no `===`: Go never coerces types, so `==` is already strict). Logic is `&&`, `||`, `!`.

`if` may start with a short statement, separated by `;`. The variable it declares exists only inside the `if`/`else`:

```go
if n, err := strconv.Atoi(s); err != nil {
	return err
}
```

`switch` compares one value against cases. Unlike JavaScript, a case does **not** fall through to the next one, so there is no `break`:

```go
switch command {
case "greet":
	fmt.Println("hello")
case "add", "sum":            // several values for one case
	fmt.Println("adding")
default:
	fmt.Println("unknown command")
}
```

### 7. `for` is the only loop

Go has one loop keyword, `for`, in four forms:

```go
for i := 0; i < 3; i++ { }        // classic C-style loop, like TS
for n < 100 { n *= 2 }            // "while" loop: just a condition
for { break }                     // infinite loop; leave with break or return
for i, v := range nums { }        // loop over a slice: index and value
```

`range` is how you iterate over a collection, and it always gives **two** things:

| Go | TypeScript |
|---|---|
| `for i, v := range nums` | `nums.forEach((v, i) => …)` |
| `for _, v := range nums` | `for (const v of nums)` — `_` discards the index |
| `for i := range nums` | `for (let i = 0; i < nums.length; i++)` |
| `for k, v := range ages` (a map) | `for (const [k, v] of ages)` — but **in random order** |

The most common Go-reading mistake for TypeScript developers: `for v := range nums` gives you the **index**, not the value, because the index comes first. Write `for _, v := range nums` when you want values.

`continue` skips to the next iteration and `break` leaves the loop, as in TypeScript.

### 8. Slices: Go's arrays

```go
nums := []int{3, 1, 4}          // literal, like [3, 1, 4]
fmt.Println(len(nums))          // 3 — len is a built-in function, not a property
first := nums[0]                // 3; nums[5] would crash ("index out of range")
nums = append(nums, 1, 5)       // push: append RETURNS the new slice — always reassign
rest := nums[1:]                // [1 4 1 5] — slicing, like nums.slice(1)
middle := nums[1:3]             // [1 4] — from index 1 up to (not including) 3
empty := make([]int, 3)         // [0 0 0] — make creates a slice of a given length
var none []int                  // nil slice: len 0, append works on it
```

| Go | TypeScript |
|---|---|
| `len(s)` | `s.length` |
| `s = append(s, x)` | `s.push(x)` |
| `s[1:3]` | `s.slice(1, 3)` |
| `make([]int, n)` | `new Array(n).fill(0)` |

Two things differ from JavaScript arrays: reading past the end **panics** (crashes) instead of returning `undefined`, and `append` returns a value you must assign back. Lessons 11–12 explain why.

### 9. Maps

```go
ages := map[string]int{"ada": 36, "alan": 41}   // literal
counts := make(map[string]int)                 // empty map, ready to use
counts["go"] = 1                               // set
counts["go"]++                                 // missing keys read as the zero value, so this works even for a new key
age := ages["grace"]                           // 0 — missing key gives the zero value, not undefined
age, ok := ages["grace"]                       // "comma ok": ok is false when the key is missing
delete(ages, "alan")                           // remove
fmt.Println(len(ages))                         // number of entries
```

| Go | TypeScript `Map` |
|---|---|
| `m[k] = v` | `m.set(k, v)` |
| `v := m[k]` | `m.get(k) ?? 0` |
| `v, ok := m[k]` | `m.has(k)` and `m.get(k)` together |
| `delete(m, k)` | `m.delete(k)` |
| `len(m)` | `m.size` |

A map declared with `var m map[string]int` is `nil`: reading from it works, but **writing to it panics**. Create maps with a literal or `make` before writing.

### 10. Strings, `fmt` and format verbs

Strings use double quotes. Single quotes are **not** strings in Go: `'a'` is a single character (a *rune*, a number), and `"a" + 'b'` does not compile. Backticks make a raw multi-line string.

The `strings` and `strconv` packages hold the functions TypeScript puts on the string itself:

| Go | TypeScript |
|---|---|
| `strings.TrimSpace(s)` | `s.trim()` |
| `strings.ToUpper(s)`, `strings.ToLower(s)` | `s.toUpperCase()`, `s.toLowerCase()` |
| `strings.Fields(s)` | `s.trim().split(/\s+/)` — words separated by any whitespace (but `Fields("")` is an empty slice, not `[""]`) |
| `strings.Split(s, ",")` | `s.split(",")` |
| `strings.Join(parts, ", ")` | `parts.join(", ")` |
| `strings.Contains(s, "x")` | `s.includes("x")` |
| `before, after, found := strings.Cut(s, "=")` | split on the **first** `"="`; `found` is `false` if there is none |
| `strconv.Atoi(s)` | `Number(s)` — but returns an `error` for anything that is not a whole number |
| `strconv.Itoa(n)` | `String(n)` |
| `strconv.Quote(s)` | `JSON.stringify(s)` — the string in quotes |
| `s[:1]`, `s[1:]` | `s.slice(0, 1)`, `s.slice(1)` — strings slice like slices do |
| `s[0]`, `len(s)` | first **byte** and length in **bytes** — fine for ASCII text; lesson 9 explains Unicode |

`fmt` prints and formats. The `f` functions take a format string with **verbs** that start with `%`:

```go
fmt.Println("total:", 3, true)              // total: 3 true   (spaces between, newline at end)
fmt.Printf("%s owes %d cents\n", "Ada", 250) // Ada owes 250 cents   (no automatic newline)
label := fmt.Sprintf("%.2f", 3.5)           // "3.50" — Sprintf returns the string instead of printing
err := fmt.Errorf("bad input %q", "x y")    // error text: bad input "x y"
```

| Verb | Prints | Example |
|---|---|---|
| `%v` | any value in its default format | `[1 2 3]`, `map[a:1]`, an error's message |
| `%d` | an integer | `42` |
| `%s` | a string | `Ada` |
| `%q` | a string **in double quotes**, with escapes | `"x y"` — shows blanks and empty strings clearly in errors |
| `%.2f` | a float with 2 decimals | `3.50` |
| `\n` | a newline | |

`Println` adds the newline; `Printf` does not. This is like TypeScript template literals, except the values are passed after the format string instead of being written inside `${}`.

### 11. Two more things lesson 2 uses

- **Structs** are Go's typed objects: `type User struct { Name string; Age int }`, created with `User{Name: "Ada", Age: 36}` and read with `u.Name`. Lesson 15 covers them.
- **`defer f()`** schedules `f()` to run when the surrounding function returns — like a `finally` block written at the top. Lesson 2 shows what happens to it when the program exits.

### 12. The compiler is strict about unused things

```go
import "os"          // error: "os" imported and not used

func f() {
	x := 5           // error: declared and not used: x
}
```

An unused import or an unused local variable is a **compile error**, not a warning. That is why exercise starters in this lab only import what the starter itself uses, and why some starters contain a line like `_ = errors.New`: assigning to `_` counts as a use, which keeps the `errors` import valid until your own code uses it. Delete that line once you call `errors.New` yourself.

### 13. How an exercise in this lab runs

Each exercise gives you `solution.go` in `package lab`, with functions to complete. When you press **Run tests**, the lab copies your file next to a hidden test file (`hidden_test.go`, also `package lab`) in an isolated container and runs `go test`. Each `func TestSomething(t *testing.T)` in that file calls your functions and reports a failure with a message like `Greeting("  ") = "Hello, !"; want "Hello, stranger!"` — read it as "called with, got, wanted". If your code does not compile, no test runs: the output shows compiler errors with a `line:column` position instead. Fix the first error first; later ones are often caused by it.

## Worked example

**Task.** Count how many times each word appears in a sentence, ignoring case: `"the cat the hat"` → `the: 2, cat: 1, hat: 1`.

TypeScript first, so you can compare:

```ts
export function countWords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const word of text.trim().split(/\s+/)) {
    if (word === "") continue;
    const w = word.toLowerCase();
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  return counts;
}
```

The same function in Go:

```go
package lab

import "strings"

// CountWords returns how many times each lower-cased word appears in text.
func CountWords(text string) map[string]int {
	counts := make(map[string]int)
	for _, word := range strings.Fields(text) {
		counts[strings.ToLower(word)]++
	}
	return counts
}
```

**Line-by-line reading.**

- `import "strings"` — one package, so no parentheses are needed.
- `func CountWords(text string) map[string]int` — exported (capital C), takes a `string`, returns a map from string to int.
- `counts := make(map[string]int)` — `:=` declares a new variable; `make` creates an empty, writable map. A `var counts map[string]int` here would be `nil`, and the first write would panic.
- `for _, word := range strings.Fields(text)` — `Fields` splits on any run of whitespace and never returns empty strings, so the TypeScript `if (word === "")` check is unnecessary. `_` discards the index.
- `counts[strings.ToLower(word)]++` — a missing key reads as `0`, so `++` works for the first occurrence too. No `?? 0` needed.
- The function cannot fail, so it returns only the map and no `error`.

## Guided practice

1. **Guided exercise — first functions.** Write `Greeting`, `PriceTag` and `SumEven`. Each step names the exact syntax to use and links back to a section of this lesson.
2. **Challenge — words, ages and initials.** Implement `CountWords`, `ParseAge` and `Initials` from the specification, using slices, maps, `strconv.Atoi` and `fmt.Errorf`.
3. **Debugging — translated from TypeScript.** A teammate translated four TypeScript functions line by line. It does not compile. Fix the compile errors one at a time, reading each message, then fix the two bugs the tests reveal.

## Common mistakes

- **`for v := range nums` when you wanted values.** The first variable is the index. Write `for _, v := range nums`.
- **`:=` versus `=`.** `:=` creates a variable; `=` changes one that exists. Using `:=` inside an `if` or loop body can create a *new* variable that hides the outer one, so the outer one never changes.
- **Mixing `int` and `float64`.** `sum / len(xs)` is integer division and drops the fraction; convert first: `float64(sum) / float64(len(xs))`.
- **Single quotes for strings.** `'!'` is a rune (a number), not a string. Use `"!"`.
- **Forgetting to assign `append`'s result.** `append(nums, 4)` on its own line does nothing useful (and the compiler rejects it as an unused value); write `nums = append(nums, 4)`.
- **Writing to a `nil` map.** `var m map[string]int; m["a"] = 1` panics. Use `make` or a literal.
- **Leaving an unused import or variable while you work.** It stops compilation. Use it, delete it, or assign it to `_` temporarily.

## Cross-language connection

Most of Go's surface maps one-to-one onto TypeScript, but three differences run deep and come back in every track. **Errors are values**, returned and checked, instead of thrown — Rust takes the same idea further with `Result<T, E>`. **No implicit conversions**: TypeScript's `number` is one type, while Go (and Rust) separate integers from floats and make you convert, which removes a whole class of rounding surprises. **Zero values instead of `undefined`**: every Go variable always holds a valid value of its type, whereas Rust requires you to initialise everything explicitly and TypeScript allows `undefined` almost anywhere. Notice also what Go leaves out compared with TypeScript: no classes, no `===`, no `while`, no fall-through in `switch`, and only one way to format code.

## Trace before running

### What does this print?

```go
nums := []int{4, 7, 10}
for i := range nums {
	fmt.Println(i)
}
```

**Answer.** `0`, `1`, `2` on separate lines. With one variable, `range` over a slice gives the **index**, not the value. To print `4`, `7` and `10`, write `for _, n := range nums` and print `n`.

### What does this print?

```go
counts := map[string]int{"a": 1}
counts["b"]++
fmt.Println(counts["a"], counts["b"], counts["z"], len(counts))
```

**Answer.** `1 1 0 2`. `counts["b"]++` reads the missing key as `0` and stores `1`. Reading `counts["z"]` returns `0` but does **not** add the key, so the map has 2 entries.

### Which lines fail to compile, and why?

```go
package lab

import (
	"fmt"
	"strings"
)

func Shout(s string) string {
	result := strings.ToUpper(s)
	return result + "!"
}

func Average(a, b int) float64 {
	return (a + b) / 2
}
```

**Answer.** Two errors. `"fmt"` is imported and not used (nothing calls `fmt.…`). `Average` returns `(a + b) / 2`, which is an `int`, where a `float64` is required — Go will not convert it. The fix is `float64(a+b) / 2`, which also avoids integer division: `Average(1, 2)` is then `1.5`, not `1`. `Shout` is fine: `"!"` is a string.

### What does this print?

```go
total := 0
for _, n := range []int{1, 2, 3} {
	total := total + n
	fmt.Print(total, " ")
}
fmt.Println(total)
```

**Answer.** `1 2 3 0`. Inside the loop, `total := total + n` declares a **new** `total` that only exists for that iteration; the right-hand side still reads the outer `total`, which stays `0`. Each iteration prints `0 + n`, and the outer `total` is printed as `0` at the end. Changing `:=` to `=` inside the loop makes it print `1 3 6 6`.

## Explain-back

- Explain to a TypeScript developer the difference between `x := 5`, `x = 5` and `var x int`, and what value `x` has after `var x int`.
- Explain the two ways to receive results from `range` over a slice, and the bug you get when you write `for v := range nums` expecting values.
- Explain why Go reports an unused variable or import as an error, and how the lab's starters cope with it.
- Read this signature aloud in plain English, naming every part: `func ParsePair(s string) (key, value string, err error)`.

## Review

- immediate: Without looking, write a Go function `Max(nums []int) int` that returns the largest number (assume at least one element), using `for _, n := range`.
- immediate: Translate `const label = \`${name}: ${price.toFixed(2)}\`` into Go using `fmt.Sprintf`.
- 1d: List from memory the four forms of `for`, and the TypeScript equivalent of each.
- 7d: Explain why `float64(sum / count)` and `float64(sum) / float64(count)` give different results, with an example.
- 30d: Read the worked example of Go lesson 1 and, for each line, name which section of this lesson explains its syntax.
