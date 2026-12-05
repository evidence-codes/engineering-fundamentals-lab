---
id: go-01
title: Go's design goals, toolchain, and project layout
minutes: 50
prerequisites: []
---

## Objectives

- Describe the problems Go was designed to solve and how those goals show up in the language (fast builds, explicit errors, one formatting style, simple composition).
- Use the core toolchain commands — `go run`, `go build`, `go test`, `go vet`, `gofmt`, `go mod` — and explain what each one checks.
- Explain how modules, packages and directories relate, and why capitalisation controls visibility.
- Read a `go vet` or compiler diagnostic and locate the exact line it refers to.

## Why this matters

Go was created at Google to make large codebases, worked on by many engineers, fast to build and easy to read. Almost every unusual decision in the language — no unused imports, a single formatting style, visibility by capitalisation, errors as ordinary values — serves that goal. If you understand the goals, the rules stop feeling arbitrary and you can predict how idiomatic Go code *should* look before you have memorised the conventions.

## Explanation

### Design goals you will feel every day

- **Fast compilation.** Dependencies are explicit and unused imports are compile errors, so the compiler never reads code it does not need. A large service builds in seconds.
- **Readability over cleverness.** There is one loop keyword (`for`), no operator overloading, no implicit numeric conversions and no inheritance. Code written by a stranger looks like code written by you.
- **One format.** `gofmt` defines the layout of Go code. Teams do not debate brace placement; reviewers concentrate on behaviour.
- **Explicit failure.** Functions return an `error` value alongside their result. You will meet this in lesson 8 and use it in every lesson after.
- **Concurrency as a built-in.** Goroutines and channels are part of the language, not a library (Unit 4).

### The toolchain

| Command | What it does | What it proves |
|---|---|---|
| `go run .` | compiles to a temporary binary and runs it | the program builds and starts |
| `go build ./...` | compiles every package | the code is type-correct |
| `go test ./...` | builds test binaries and runs `TestXxx` functions | behaviour matches the tests |
| `go vet ./...` | static analysis for suspicious constructs | e.g. a `Printf` verb matches its argument |
| `gofmt -l .` | lists files whose formatting differs from the standard | layout is canonical |
| `go mod tidy` | adds missing and removes unused module requirements | `go.mod` matches the imports |

`go test` automatically runs a subset of `vet` checks before the tests. A `Printf` call with the wrong verb is therefore a *test failure*, not just a warning — the IDE in this course behaves the same way.

### Modules, packages, directories

- A **module** is a tree of Go code with a `go.mod` file at its root. `go.mod` names the module (its import path) and the Go version.
- A **package** is one directory. Every `.go` file in the directory starts with the same `package` clause.
- A package named `main` with a `func main()` builds an executable. Any other name builds a library.
- **Exported** identifiers start with an upper-case letter (`Greet`, `Config`). Lower-case identifiers (`normalize`) are visible only inside their package. There are no `public`/`private` keywords.

A common service layout:

```
myservice/
  go.mod            module example.com/myservice
  cmd/api/main.go   package main — wires things together
  internal/orders/  package orders — cannot be imported from outside this module
  internal/store/   package store
```

The `internal/` directory is enforced by the toolchain: code outside `myservice` cannot import it. That gives you a real boundary without any framework.

## Worked example

**Task.** Write a reusable package function that formats a greeting, and keep the helper private.

```go
package greet

import "strings"

// Greet returns a greeting for name. An empty or blank name greets the world.
func Greet(name string) string {
	return "Hello, " + normalize(name) + "!"
}

func normalize(name string) string {
	name = strings.TrimSpace(name)
	if name == "" {
		return "World"
	}
	return name
}
```

**Reasoning.**

1. `Greet` is capitalised because callers in other packages need it; `normalize` is an implementation detail, so it is lower-case. If we later rename or delete `normalize`, no other package can break.
2. The doc comment starts with the identifier's name — the convention `go doc` and linters expect.
3. Indentation uses tabs because that is what `gofmt` produces. You never align by hand; you run `gofmt -w .` (most editors do it on save).
4. `strings` is imported because it is used. Delete the call to `strings.TrimSpace` and the import becomes a *compile error*, not a warning.

## Guided practice

1. In the challenge exercise, read the starter and identify which identifiers are exported. Predict which ones a test in another package could call.
2. Implement the behaviour, then deliberately mis-indent one line with spaces. Run the tests and read the formatting failure: it tells you the file is not `gofmt`-clean. Fix the indentation and re-run.
3. Add an unused import (for example `"os"`), run, and read the diagnostic. Note the file, line and column, then remove the import.

## Common mistakes

- **Treating `go vet` findings as optional.** In `go test` the printf, struct-tag and several other checks fail the build.
- **Leaving an unused variable or import "for later".** Go refuses to compile it. Comment out the code or use `_` deliberately, and remove it before committing.
- **Naming a package after its directory's role instead of its contents** (`utils`, `common`). Packages should be named for what they provide: `orders`, `store`, `greet`.
- **Exporting everything.** Every exported name is a promise to callers. Start lower-case and export only what another package actually needs.

## Trace before running

### `go test` is run on this package. Does it build? If not, which tool reports the problem and why?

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

**Answer.** It does not get as far as running tests, for two separate reasons. First, the compiler rejects the program because `"strings"` is imported and not used (`"strings" imported and not used`). Remove that import and the code compiles, but the `vet` checks that `go test` runs report `fmt.Sprintf format %s has arg count of wrong type int`, which also fails the test run. The fix is `%d`.

### Which of these identifiers can be used from a different package that imports `lab`?

```go
package lab

type Order struct {
	ID    string
	total int
}

func NewOrder(id string) Order { return Order{ID: id} }
func (o Order) Total() int     { return o.total }
func validate(o Order) error   { return nil }
```

**Answer.** `Order`, its field `ID`, `NewOrder` and the method `Total` are exported because they start with an upper-case letter. The field `total` and the function `validate` are package-private. Another package can read the total only through the `Total()` method — this is how Go packages enforce invariants without `private` keywords.

## Explain-back

- Explain why Go makes unused imports and variables a compile error, connecting your answer to the language's design goals.
- Describe the difference between a module, a package and a directory, using a service with `cmd/` and `internal/` as your example.
- A teammate says "`go vet` is just a linter, we can ignore it". Explain what `go test` does with vet findings and give one bug vet catches that the compiler does not.

## Review

- immediate: Without notes, list the six toolchain commands from this lesson and one thing each verifies.
- 1d: Sketch the directory layout for a service with an HTTP entry point and two internal packages. Mark which identifiers you would export from each package and why.
- 7d: Write a `Printf` call that `go vet` rejects and explain how to fix it. Then explain what `internal/` prevents that lower-case identifiers do not.
