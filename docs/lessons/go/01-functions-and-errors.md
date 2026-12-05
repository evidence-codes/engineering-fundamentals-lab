# Go 01 — Functions, multiple returns, and errors

**IDE exercise:** `go-day-01-ex-01` · Beginner · 40–55 minutes

## Why this matters
Go makes failure handling visible. A function can return a useful result and an error, asking the caller to decide what to do when an operation cannot be completed. This pattern appears throughout Go's standard library and production services.

## Outcomes
- Read and write Go function signatures.
- Understand multiple return values.
- Return an error for invalid input.
- Handle an error at the call site.

## Recall before reading
1. What is a parameter?
2. What does a Go function return when its signature declares two results?
3. Why is an error better than silently returning zero for invalid input?

## 1. Function signatures
```go
func multiply(price float64, quantity int) float64 {
    return price * float64(quantity)
}
```
Go does not implicitly convert between these numeric types. The conversion to `float64` is explicit.

## 2. Result plus error
```go
func divide(a, b float64) (float64, error) {
    if b == 0 {
        return 0, errors.New("denominator cannot be zero")
    }
    return a / b, nil
}
```
The caller handles both values:
```go
result, err := divide(10, 2)
if err != nil {
    return
}
fmt.Println(result)
```
A successful operation commonly returns a nil error. A failed operation returns a non-nil error. Do not ignore an error merely because the happy path works.

## 3. Validate before calculating
For an order total, define the valid domain first: price cannot be negative; quantity must be greater than zero. Validate before multiplication so invalid values do not flow into the calculation.

## Trace before running
For price `12.5` and quantity `4`, calculate the total by hand. For price `-1`, should the function return a negative total or an error? Explain why.

## Guided practice
Implement `calculateArea(width, height float64) (float64, error)`. Reject either dimension if it is less than or equal to zero.

## Independent browser IDE exercise
Open **Go → Calculate an order total** (`go-day-01-ex-01`). Return price multiplied by quantity for valid inputs. Return an error for negative price, zero quantity, or negative quantity. Run the hidden checks after making your first attempt.

## Debugging challenge
```go
func safeDivide(a, b float64) (float64, error) {
    return a / b, nil
}
```
Identify the missing condition and the failure it permits. Fix it without changing the signature.

## Retrieval challenge
Write a function that accepts a username and returns an error if the string is empty. Explain why the caller must inspect the error.

## Explain-back
Explain `nil` in the error return, why Go makes errors explicit, and how a caller chooses to retry, return, or translate an error.

## Completion check
- [ ] Can read a signature with two return values.
- [ ] Validates before calculating.
- [ ] Checks errors at the call site.
- [ ] Can reproduce the pattern tomorrow without notes.
