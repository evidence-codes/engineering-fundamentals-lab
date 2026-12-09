---
id: go-01
title: Functions, multiple returns, and errors
minutes: 60
prerequisites: [go-00]
status: draft
---

## Objectives

- Read and write Go function signatures, including multiple results and named results.
- Return an `error` for invalid input or failed operations, and return a useful zero value alongside it.
- Check every error at the call site and choose deliberately between returning, wrapping later, or handling it.
- Recognise the classic error-handling bugs: ignored errors, overwritten `err` variables, and `nil` errors returned on failure.

## Recall before reading

- In the language you use most, how does a function tell its caller that it failed? How does the caller find out?
- What should a function that computes an order total do when the quantity is negative? List at least two options and one drawback of each.
- What is a "zero value"? Guess the zero values of `int`, `string` and `error` in Go.

## Why this matters

*New to Go syntax?* Every construct this lesson's code uses — `:=`, `for … range`, maps, `strings.Cut`, and format verbs such as `%q` and `%v` — is explained in [lesson 0, Reading Go code](/lessons/go-00). This lesson concentrates on functions and errors.

Go makes failure visible. Instead of exceptions that can fly past any number of stack frames, a Go function that can fail returns an `error` as an ordinary value, and the caller must decide what to do with it on the very next lines. This is the most important habit in the language: the standard library, every database driver and every HTTP client use it. Engineers coming from exception-based languages often find it repetitive at first. The repetition has a purpose — it makes every failure path visible in code review — but only if the pattern is applied consistently. One ignored error is a silent bug.

## Explanation

### Signatures

```go
func multiply(price float64, quantity int) float64 {
	return price * float64(quantity)
}
```

Parameter types follow names, the result type follows the parameter list, and Go never converts between numeric types implicitly — `float64(quantity)` is required. Consecutive parameters of the same type can share it: `func add(a, b int) int`.

### Multiple results

A function can return several values. The idiomatic shape for "a result or a failure" puts `error` **last**:

```go
func divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, errors.New("division by zero")
	}
	return a / b, nil
}
```

- `error` is a built-in interface; `nil` means "no error".
- On failure, return the **zero value** for the other results (`0`, `""`, `nil`) together with a non-nil error. Callers must not use the other results when `err != nil`.
- `errors.New` creates a simple error; `fmt.Errorf("parse %q: %v", s, err)` creates one with context (lesson 22 covers wrapping with `%w`).

### Handling errors at the call site

```go
result, err := divide(10, 0)
if err != nil {
	return fmt.Errorf("compute ratio: %v", err) // or handle it
}
fmt.Println(result)
```

The `if err != nil` block comes immediately after the call. The "happy path" continues un-indented below it, which keeps functions readable even with many checks. When you deliberately do not need a value, discard it with `_` — but discarding an `error` with `_` should be rare and justified.

### Named results

```go
func split(pair string) (key, value string, err error) {
	…
}
```

Named results document what each value means and are initialised to their zero values. A bare `return` returns their current values. Use names for documentation; avoid bare returns in long functions, where they make it hard to see what is returned.

### Three classic bugs

1. **Ignored error:** `n, _ := strconv.Atoi(s)` silently uses `0` for bad input.
2. **Overwritten error:** assigning `err` twice before checking the first one loses the first failure.
3. **`nil` on failure:** `return nil, nil` after detecting a problem tells the caller everything succeeded.

## Worked example

**Task.** Parse a `"key=value"` setting, rejecting malformed input.

```go
func ParsePair(s string) (string, string, error) {
	key, value, found := strings.Cut(s, "=")
	if !found {
		return "", "", fmt.Errorf("parse %q: missing '='", s)
	}
	key = strings.TrimSpace(key)
	if key == "" {
		return "", "", fmt.Errorf("parse %q: empty key", s)
	}
	return key, strings.TrimSpace(value), nil
}
```

**Line-by-line reasoning.**

- `strings.Cut` itself returns three values: before, after and whether the separator was found — the standard library uses the same multiple-result style for non-error outcomes ("comma-ok").
- Each failure returns zero values plus an error whose message includes the input (`%q` quotes it), so a log line is actionable.
- The success path returns `nil` explicitly. A reader sees all three outcomes without reading any other function.
- The caller writes `key, value, err := ParsePair(line)` and checks `err` before touching `key` or `value`.

## Guided practice

1. **Guided exercise — order total.** Write down the valid domain first (price ≥ 0, quantity ≥ 1). Implement the validation branches one at a time, running the tests after each, then the multiplication.
2. **Challenge — splitting a bill.** Before coding, work out by hand how 1000 cents split between 3 people should be distributed. Then implement `ParsePair` and `SplitBill`.
3. **Debugging.** In the loader, trace one malformed line through the code by hand, writing down the value of `err` after each statement.

## Common mistakes

- **Returning a partial result with an error.** Callers are entitled to ignore other results when `err != nil`; return zero values.
- **`return nil, nil` on a detected failure.** It is tempting when you "just want to skip" bad input, but the caller cannot tell skipping from success.
- **Checking `err` once after two calls.** The first error was overwritten before it was inspected.
- **Panicking for ordinary failures.** `panic` is for programmer errors and impossible states, not for bad input from users or files.
- **Error messages without context.** `invalid input` is useless in a log; `parse "a=": empty key` is not.

## Cross-language connection

TypeScript usually signals failure by throwing, which is invisible in the signature; Go puts the failure in the signature, so the compiler reminds the caller that something can go wrong (though it cannot force the caller to *check* it — `go vet` and linters help). Rust goes one step further: `Result<T, E>` makes it impossible to use the value without handling the error (Rust lesson 14).

## Trace before running

### What does this print?

```go
func half(n int) (int, error) {
	if n%2 != 0 {
		return 0, fmt.Errorf("%d is odd", n)
	}
	return n / 2, nil
}

func main() {
	for _, n := range []int{8, 3, -4} {
		h, err := half(n)
		if err != nil {
			fmt.Println("error:", err)
			continue
		}
		fmt.Println(h)
	}
}
```

**Answer.** `4`, then `error: 3 is odd`, then `-2`. For `-4`, `-4 % 2` is `0` in Go (the remainder takes the sign of the dividend), so it is even and halves to `-2`. The `continue` after printing the error prevents the zero value `0` from being printed as if it were a result.

### Which line has a bug, and what does `total` end up being for the input `["5", "x", "7"]`?

```go
total := 0
var err error
for _, s := range []string{"5", "x", "7"} {
	var n int
	n, err = strconv.Atoi(s)
	total += n
}
if err != nil {
	fmt.Println("failed:", err)
}
fmt.Println(total)
```

**Answer.** The bug is that `err` is only checked after the loop. For `"x"`, `Atoi` returns `0` and an error, which is overwritten by the successful parse of `"7"`. The program prints `12` and never reports the failure. The check must happen inside the loop, immediately after each call.

## Explain-back

- Explain the convention "return zero values with a non-nil error" and why callers rely on it.
- Compare Go's error values with exceptions in a language you know. What does each make easy, and what does each make easy to get wrong?
- Describe the three classic error-handling bugs from this lesson and how a reviewer would spot each one.

## Review

- immediate: Write `func parsePercent(s string) (int, error)` from memory, returning an error for non-numbers and values outside 0–100.
- 1d: Explain named results and bare returns, and when a bare return makes code harder to read.
- 7d: Given a function that calls three fallible operations in sequence, write it so that each error is checked and the returned error says which step failed.
