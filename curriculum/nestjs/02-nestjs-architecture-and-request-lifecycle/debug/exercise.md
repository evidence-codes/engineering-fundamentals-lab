---
title: The pipeline that answers wrongly
kind: debug
---

This invoices API should behave like this:

- Without the header `x-api-key: secret-key` → **403** (the guard returns `false`).
- `GET /invoices/1` with the key → **200** `{ "data": { "id": 1, "total": 120 } }`.
- `GET /invoices/99` with the key → **404**.

Everything compiles, but every request gets a wrong answer. There are **three** defects, each in a different lifecycle stage. Run the tests, and for each failing test write down *which stage* produced the wrong status or body before you change anything.

## Hints

- Concept: a wrong status code tells you which stage produced the response — 403 from a guard, 500 from an unrecognised exception, an unwrapped body from an interceptor that did not transform.
- Approach: fix them in lifecycle order. Requests with a valid key are all rejected, so start with the guard, then look at the body shape, then the error status.
- Mechanism: Node lower-cases incoming header names; `tap` observes values while `map` replaces them; only `HttpException` subclasses keep their status.

## On success

You diagnosed each defect from the stage that produced it, rather than reading the code top to bottom — the fastest way to debug a request pipeline.

## Solution notes

1. **Guard.** `request.headers['X-Api-Key']` is always `undefined` because Node lower-cases header names, so the guard rejected every request with 403. Reading `request.headers['x-api-key']` fixes it.
2. **Interceptor.** `tap((data) => ({ data }))` runs the function and *discards* its return value, so the response was never wrapped. `map` replaces the emitted value.
3. **Exception.** `throw new Error(...)` is not an `HttpException`, so the built-in exception filter answered `500 Internal Server Error`. `NotFoundException` gives 404 with a useful message.

Notice the diagnostic shortcut: before the guard was fixed, the interceptor and exception bugs were invisible because the guard stopped every request. Fixing stages in lifecycle order reveals the next defect each time.
