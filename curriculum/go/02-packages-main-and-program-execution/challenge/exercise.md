---
title: A testable command-line tool
kind: challenge
---

Implement `run(args []string, stdout, stderr io.Writer) int` for a tiny CLI. `main` is already written and must stay as it is.

| Arguments | stdout | stderr | exit code |
|---|---|---|---|
| *(none)* | — | `usage: tool <greet NAME \| repeat N WORD>` | `2` |
| `greet Ada` | `Hello, Ada!` | — | `0` |
| `repeat 3 go` | `go go go` | — | `0` |
| `repeat 0 go` | an empty line | — | `0` |
| `repeat x go` or `repeat -1 go` | — | `repeat: invalid count "x"` (the argument, quoted) | `2` |
| wrong number of arguments for a command | — | the usage line | `2` |
| any other command, e.g. `fly` | — | `unknown command "fly"` | `2` |

Every line written ends with a newline. Use `fmt.Fprintln` / `fmt.Fprintf` with the writers you were given — never `fmt.Println` or `os.Exit` inside `run`.

## Hints

- Concept: the function must behave entirely through its parameters and return value, because that is the only way a test (or another program) can observe it.
- Check `len(args)` before indexing; `args[0]` on an empty slice panics. A `switch args[0]` with one case per command keeps the structure flat.
- `strconv.Atoi` returns `(int, error)`. A negative number parses successfully, so it needs its own check.
- `strings.Repeat` would leave a trailing space. Build a slice of words and use `strings.Join(words, " ")` instead.
- `%q` in a format string prints a value in double quotes.

## On success

Your program's behaviour, output streams and exit codes are all verifiable from an ordinary unit test — the foundation of every well-tested Go CLI and service entry point.

## Solution notes

`run` handles argument-count errors before indexing so it never panics on short input. The `switch` on the command keeps each command's validation next to its behaviour. For `repeat`, the error check and the negative check share one branch because both are "invalid count" from the user's point of view; `strconv.Atoi` succeeds on `"-1"`, so the range check is necessary.

Building a slice of words and joining with `strings.Join` avoids a trailing separator — `strings.Repeat(word+" ", n)` would leave one, and trimming afterwards would be wrong if the word itself ended in a space.

**Trade-offs and alternatives.** For a real CLI with flags you would use the standard `flag` package (or `flag.NewFlagSet` per subcommand), which produces usage messages and exit code `2` for you. Hand-written parsing is fine for this exercise because the point is the testable shape: arguments in, writers in, exit code out.
