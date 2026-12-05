---
id: go-02
title: Packages, main, and program execution
minutes: 55
prerequisites: [go-01]
---

## Objectives

- Trace the order in which a Go program initialises: imported packages, package-level variables, `init` functions, then `main`.
- Explain what `os.Exit` does to deferred calls and why exit codes matter to the caller of a program.
- Structure a command-line program so its logic lives in a testable `run` function that receives its arguments and output streams.
- Write to `stdout` and `stderr` through `io.Writer` values instead of global state.

## Why this matters

Every Go service and tool starts in `package main`, and most of them start badly: logic written directly in `main`, reading `os.Args` and printing with `fmt.Println`. That code cannot be tested without spawning a process, and its error handling is usually "print something and exit 0". Understanding how execution actually begins — and separating *wiring* from *behaviour* — is the first step to programs that are both testable and honest with their callers.

## Explanation

### How a program starts

1. The runtime initialises every imported package, dependencies first. Each package is initialised exactly once, no matter how many packages import it.
2. Within a package, **package-level variables** are initialised in dependency order (a variable that depends on another is initialised after it), then every `init()` function runs in the order the files are presented to the compiler.
3. Finally `main.main()` runs. When it returns, the program exits with status `0` — *even if goroutines are still running*.

```go
var config = loadConfig() // runs before init and main

func init() { log.SetPrefix("svc ") } // may appear several times per package

func main() { /* starts here */ }
```

`init` is useful for registering things (drivers, codecs) but hides control flow. Prefer explicit construction in `main`.

### Exit codes and `os.Exit`

Shells, CI systems and container orchestrators read a process's exit code: `0` means success, anything else failure. By convention `1` is a general error and `2` a usage error (bad flags or arguments).

`os.Exit(code)` terminates the process **immediately**: deferred functions do **not** run. That makes this pattern dangerous:

```go
func main() {
	f, _ := os.Create("out.txt")
	defer f.Close() // never runs if os.Exit is called below
	if err := work(f); err != nil {
		os.Exit(1)
	}
}
```

### The `run` pattern

Keep `main` tiny and move everything into a function whose inputs and outputs are explicit:

```go
func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}

func run(args []string, stdout, stderr io.Writer) int {
	// parse args, do work, write output, return an exit code
}
```

`io.Writer` is an interface with one method, `Write([]byte) (int, error)`. `os.Stdout` implements it, and so does `*bytes.Buffer`, which is what a test passes in. `fmt.Fprintln(stdout, ...)` writes to whichever writer you were given. Because `run` returns the code instead of calling `os.Exit`, its deferred calls always run, and a test can assert on both the output and the code.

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

**Reasoning.** Errors go to `stderr` so that `sum 1 x > result.txt` does not put an error message into the result file. Normal output goes to `stdout`. The function returns `2` for misuse, which scripts can distinguish from a successful `0`. A test can call `run([]string{"1", "x"}, &out, &errOut)` and check all three outcomes without starting a process. `%q` quotes the bad argument, which makes empty strings and spaces visible in the message.

## Guided practice

1. Read the challenge starter: `main` is already written. Do not change it; all work happens in `run`.
2. Handle the "no arguments" case first, then the `greet` command, then unknown commands. Run the tests after each step and watch one more test turn green.
3. For `repeat`, use `strconv.Atoi` and check its error before using the number. Decide which exit code a negative count deserves (the specification tells you).

## Common mistakes

- **Calling `os.Exit` deep inside the program.** It skips every `defer`, including file closes and flushes. Return an error or code instead and exit once, in `main`.
- **Printing errors to stdout.** Output meant for humans about failures belongs on `stderr`.
- **Reading `os.Args` inside logic.** `os.Args[0]` is the program name; tests cannot control it. Pass arguments in.
- **Relying on `init` order across files.** It depends on file order given to the compiler; make dependencies explicit instead.
- **Returning from `main` while goroutines still work.** The program exits immediately; wait for them (Unit 4).

## Trace before running

### What does this program print, in order?

```go
package main

import "fmt"

var a = initA()

func initA() int { fmt.Println("var a"); return 1 }

func init() { fmt.Println("init", a) }

func main() { fmt.Println("main") }
```

**Answer.** `var a`, then `init 1`, then `main`. Package-level variables are initialised before any `init` function, and `init` runs before `main`. That is why `init` already sees `a == 1`.

### What is the exit code, and is `cleanup` printed?

```go
func main() {
	defer fmt.Println("cleanup")
	if len(os.Args) < 2 {
		fmt.Fprintln(os.Stderr, "missing argument")
		os.Exit(2)
	}
}
```

**Answer.** Run without arguments, it prints `missing argument` to stderr and exits with status `2`. `cleanup` is **not** printed: `os.Exit` ends the process without running deferred calls. With the `run` pattern, the deferred call would run because `run` returns normally before `main` calls `os.Exit`.

## Explain-back

- Describe the order of initialisation in a Go program, from imported packages to `main`, and explain one risk of putting work in `init`.
- Explain why `os.Exit` skips deferred functions and how the `run` pattern avoids the problem.
- Why should a command-line program write errors to `stderr` and return non-zero exit codes? Who consumes those signals?

## Review

- immediate: Write a `main` and `run(args []string, stdout, stderr io.Writer) int` skeleton from memory, including a usage error.
- 1d: Predict the output order of a program with two package-level variables, an `init` and `main`, then explain why.
- 7d: Explain to a teammate how you would test a CLI that currently uses `fmt.Println` and `os.Exit` throughout, and list the refactoring steps.
