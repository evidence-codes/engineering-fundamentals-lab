---
id: go-02
title: Packages, main, and program execution
minutes: 75
prerequisites: [go-01]
status: draft
---

## Objectives

- Explain how modules, packages and directories relate, and how capitalisation controls what a package exports.
- Use the core toolchain — `go run`, `go build`, `go test`, `go vet`, `gofmt`, `go mod tidy` — and say what each one verifies.
- Trace the order in which a program initialises: imported packages, package-level variables, `init` functions, then `main`.
- Explain what `os.Exit` does to deferred calls, and structure a command-line program around a testable `run` function that receives its arguments and output streams.

## Recall before reading

- In Go, how does code in one package call a function defined in another? What decides whether it is allowed to?
- What exit code does a program return when `main` simply returns? Who reads exit codes, and why do they care?
- Name two Go toolchain commands you have used and what you think each one checks.

## Why this matters

Go was designed so that large codebases, worked on by many engineers, stay fast to build and easy to read. The rules that seem strict at first — unused imports are errors, one formatting style, visibility by capitalisation — all serve that goal. And every Go service or tool starts in `package main`, where most programs start badly: logic written directly in `main`, reading `os.Args` and printing with `fmt.Println`. That code cannot be tested without spawning a process, and its error handling is often "print something and exit 0". Understanding packages, the toolchain and how execution begins lets you write programs that are idiomatic, testable and honest with their callers.

## Explanation

### Modules, packages and directories

- A **module** is a tree of Go code with a `go.mod` file at its root. `go.mod` names the module (its import path), the Go version, and its dependencies.
- A **package** is one directory. Every `.go` file in the directory starts with the same `package` clause.
- A package named `main` with a `func main()` builds an executable. Any other name builds a library.
- **Exported** identifiers start with an upper-case letter (`Greet`, `Config`, a struct field `ID`). Lower-case identifiers are visible only inside their package. There are no `public`/`private` keywords.
- A directory named `internal/` can only be imported by code rooted at its parent. The toolchain enforces this, so it is a real boundary.

```
myservice/
  go.mod            module example.com/myservice
  cmd/api/main.go   package main — wiring only
  internal/orders/  package orders
  internal/store/   package store
```

### The toolchain

| Command | What it does | What it proves |
|---|---|---|
| `go run .` | compiles to a temporary binary and runs it | the program builds and starts |
| `go build ./...` | compiles every package | the code is type-correct |
| `go test ./...` | builds and runs `TestXxx` functions | behaviour matches the tests |
| `go vet ./...` | static analysis for suspicious constructs | e.g. a `Printf` verb matches its argument |
| `gofmt -l .` | lists files whose layout differs from the standard | formatting is canonical |
| `go mod tidy` | adds missing and removes unused requirements | `go.mod` matches the imports |

Unused imports and unused local variables are **compile errors**, not warnings: the compiler never reads code it does not need, and dead dependencies cannot accumulate. `go test` also runs a subset of `vet` checks first, so a `Printf` with the wrong verb fails the test run. The IDE in this course behaves the same way.

### How a program starts

1. The runtime initialises every imported package, dependencies first, each exactly once.
2. Within a package, **package-level variables** are initialised in dependency order, then each `init()` function runs (in the order the files are presented to the compiler).
3. `main.main()` runs. When it returns, the process exits with status `0` — even if goroutines are still running.

`init` is useful for registration but hides control flow; prefer explicit construction in `main`.

### Exit codes and `os.Exit`

Shells, CI systems and container orchestrators read exit codes: `0` is success; by convention `1` is a general error and `2` a usage error. `os.Exit(code)` terminates the process **immediately**, so deferred functions do **not** run:

```go
f, _ := os.Create("out.txt")
defer f.Close() // skipped if os.Exit is called below
if err := work(f); err != nil {
	os.Exit(1)
}
```

### The `run` pattern

Keep `main` tiny and move everything into a function with explicit inputs and outputs:

```go
func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int { … }
```

`io.Writer` is an interface with one method, `Write([]byte) (int, error)`. `os.Stdout` implements it, and so does `*bytes.Buffer`, which a test passes in. Because `run` returns a code instead of calling `os.Exit`, its deferred calls always run, and a test can check the output, the error output and the code.

## Worked example

**Task.** A tool `sum` adds integer arguments: `sum 1 2 3` prints `6`. Non-integer input is a usage error.

```go
func run(args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprintln(stderr, "usage: sum N [N...]")
		return 2
	}
	total := 0
	for _, arg := range args {
		n, err := strconv.Atoi(arg)
		if err != nil {
			fmt.Fprintf(stderr, "sum: %q is not an integer\n", arg)
			return 2
		}
		total += n
	}
	fmt.Fprintln(stdout, total)
	return 0
}
```

**Line-by-line reasoning.**

- The length check comes first, so later code can never index an empty slice.
- Errors go to `stderr` so that `sum 1 x > result.txt` does not put an error message into the result file; results go to `stdout`.
- `strconv.Atoi` returns `(int, error)`; the error is checked before `n` is used — the pattern from lesson 1.
- `%q` quotes the bad argument, which makes empty strings and spaces visible.
- The function returns `2` for misuse, which scripts can distinguish from `0`, and nothing in it touches global process state, so a test can drive every path.

## Guided practice

1. **Guided exercise (greeting package).** Read the starter and identify which identifiers are exported. Implement `Greet`, then deliberately indent one line with spaces and run: read the formatting failure, fix it, rerun. Add an unused import, run, note the file, line and column in the diagnostic, then remove it.
2. **Challenge (testable CLI).** `main` is already written; all work happens in `run`. Handle "no arguments" first, then `greet`, then unknown commands, then `repeat`. Run after each step and watch one more test pass.
3. **Debugging.** In "the CLI nobody could test", list every place the function reads or writes global process state before changing anything. In "the report that will not build", fix one toolchain layer at a time.

## Common mistakes

- **Treating `go vet` findings as optional.** In `go test` the printf and several other checks fail the build.
- **Leaving an unused variable or import "for later".** Go refuses to compile it. It is tempting because other languages only warn.
- **Calling `os.Exit` deep inside the program.** It skips every `defer`, including file closes and buffered-writer flushes.
- **Printing errors to stdout.** Error output belongs on `stderr`, where it does not corrupt piped results.
- **Reading `os.Args` inside logic.** In a test binary it contains test flags; pass arguments in instead.
- **Naming packages `utils` or `common`.** Name packages for what they provide (`orders`, `store`), and export only what another package needs.

## Cross-language connection

TypeScript modules export explicitly with `export`; Go exports by capitalisation; Rust uses `pub` (lesson 18). Node.js exposes `process.exitCode` and `process.exit()`, which — like `os.Exit` — ends the process without waiting for pending work, so the same "return a code, exit once at the top" structure applies there.

## Trace before running

### `go test` is run on this package. Does it build? If not, which tool reports the problem?

```go
package lab

import (
	"fmt"
	"strings"
)

func Label(count int) string {
	return fmt.Sprintf("%s items", count)
}
```

**Answer.** The compiler rejects it first: `"strings" imported and not used`. Remove that import and it compiles, but the vet checks that `go test` runs report `fmt.Sprintf format %s has arg count of wrong type int`, which also fails the run. The fix is `%d`. The two problems are reported one layer at a time.

### What does this program print, in order, and what is the exit code when run without arguments?

```go
package main

import (
	"fmt"
	"os"
)

var a = initA()

func initA() int { fmt.Println("var a"); return 1 }

func init() { fmt.Println("init", a) }

func main() {
	defer fmt.Println("cleanup")
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "missing argument")
		os.Exit(2)
	}
}
```

**Answer.** `var a`, `init 1`, then `missing argument` (on stderr), and the exit code is `2`. Package-level variables initialise before `init`, which runs before `main`. `cleanup` is **not** printed, because `os.Exit` ends the process without running deferred calls.

## Explain-back

- Describe the difference between a module, a package and a directory, using a service with `cmd/` and `internal/` as your example. Where do capitalisation and `internal/` each draw a boundary?
- A teammate says "`go vet` is just a linter, we can ignore it". Explain what `go test` does with vet findings and give one bug vet catches that the compiler does not.
- Explain why `os.Exit` skips deferred functions and how the `run` pattern avoids the problem. What does it make testable that was not testable before?

## Review

- immediate: Write a `main` and `run(args []string, stdout, stderr io.Writer) int` skeleton from memory, including a usage error with exit code 2.
- 1d: List the six toolchain commands from this lesson and one thing each verifies. Then predict the output order of a program with two package-level variables, an `init` and `main`.
- 7d: Explain how you would refactor a CLI that uses `fmt.Println` and `os.Exit` throughout so that it can be unit-tested, and list the steps in order.
