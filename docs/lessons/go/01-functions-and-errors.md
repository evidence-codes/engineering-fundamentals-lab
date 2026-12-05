# Go 01 — Functions, multiple returns, and errors

**IDE exercise:** `go-day-01-ex-01` · **Level:** Beginner · **Estimated time:** 40–55 minutes

## Why this matters

Go makes failure handling visible. A function can return both a useful result and an error, forcing the caller to decide what to do when an operation cannot be completed. This pattern appears throughout Go's standard library and production services.

## Learning outcomes

You can:
- declare and call a Go function;
- read a function signature with multiple return values;
- return an error for invalid input;
- handle a returned error at the call site.

## Recall before reading

1. What is the difference between a function parameter and a local variable?
2. What does a Go function return if its signature declares two return values?
3. Why might returning an error be better than silently returning zero?

## 1. Function signatures describe the contract

```go
func multiply(price float64, quantity int) float64 {
    return price * float64(quantity)
}
```

The function receives a floating-point price and an integer quantity, then returns a `float64`. Go does not implicitly convert between these numeric types, so the conversion is explicit.

## 2. Multiple return values

Go functions commonly return a result and an error:

```go
func divide(numerator, denominator float64) (float64, error) {
    if denominator == 0 {
        return 0, errors.New("denominator cannot be zero")
    }
    return numerator / denominator, nil
}
```

The caller handles both values:

```go
result, err := divide(10, 2)
if err != nil {
    // decide how this operation should fail
    return
}
fmt.Println(result)
```

The convention is simple: a successful operation commonly returns a nil error; a failed operation returns a non-nil error. Do not ignore an error just because the happy path works.

## 3. Validate before calculating

For an order total, define the valid domain first:
- price cannot be negative;
- quantity must be greater than zero.

Only after validating the inputs should the function multiply them. This ordering keeps invalid data from flowing into the calculation.

## Trace it before running

For price `12.5` and quantity `4`, calculate the expected total by hand. Then consider price `-1` and quantity `4`: should the function return a negative total or an error? State why.

## Guided practice

Write a function `calculateArea(width, height float64) (float64, error)`. Reject either dimension if it is less than or equal to zero. Return the product only when both dimensions are valid.

## Independent IDE exercise

Open **Go → Calculate an order total** in the browser editor. Implement `calculateTotal(price, quantity)`.

Acceptance criteria:
- valid values return price multiplied by quantity and a nil error;
- a negative price returns an error;
- zero or negative quantity returns an error;
- validation happens before multiplication.

The hidden test suite checks the valid path and invalid input boundaries.

## Debugging challenge

What is wrong with this implementation?

```go
func safeDivide(a, b float64) (float64, error) {
    return a / b, nil
}
```

Identify the missing condition, describe the failure it permits, and fix it without changing the function signature.

## Retrieval challenge

Without notes, write a function that accepts a username and returns an error if the string is empty. Explain why the caller must inspect the returned error.

## Explain-back

Explain the meaning of `nil` in this function's error return, why Go does not automatically throw an exception for every error, and how the caller should decide whether to retry, return, or translate an error.

## Completion check

- [ ] I can read a function signature with two return values.
- [ ] I validate input before calculating.
- [ ] I check errors at the call site.
- [ ] I can implement the same pattern tomorrow without notes.
