---
title: One response shape, no secrets
kind: challenge
---

The users API returns its stored records directly, password hashes included. Implement three interceptors and register them for every route:

- **`TimingInterceptor`** — sets `X-Response-Time: <n>ms` on every response, **including errors**.
- **`EnvelopeInterceptor`** — wraps each result as `{ data: result }` (`undefined` becomes `{ data: null }`), except on routes marked `@Raw()` on the handler or the controller. Errors are not wrapped: a 404 keeps Nest's usual error body.
- **`RedactInterceptor`** — removes every key listed in the injected `REDACTED_KEYS` provider, at any depth of plain objects and arrays. It must return copies: the stored users keep their fields.

The controllers, the `Raw` decorator and the `REDACTED_KEYS` provider are written for you. Do not change the controllers: the point is to change every response in one place.

## Hints

- Concept: an interceptor wraps the handler. `next.handle()` returns an Observable of the handler's result; operators in `.pipe(...)` transform that result on the way out, and an exception from the handler travels through the same Observable as an error, which `map` skips.
- Approach: `TimingInterceptor` records the start time and sets the header both when a value arrives and when an error does. `EnvelopeInterceptor` checks the metadata before deciding whether to `map`. `RedactInterceptor` uses a recursive function that rebuilds arrays and plain objects without the listed keys. Register each with `APP_INTERCEPTOR`.
- Mechanism: `next.handle().pipe(tap({ next: stamp, error: stamp }))`; `map(data => ({ data: data ?? null }))`; `this.reflector.getAllAndOverride<boolean>(RAW, [context.getHandler(), context.getClass()])`; `Object.fromEntries(Object.entries(value).filter(...).map(...))`; `{ provide: APP_INTERCEPTOR, useClass: TimingInterceptor }`.

## On success

Every response has one shape and one timing header, and no secret leaves the API — without touching a controller.

## Solution notes

`intercept` runs before the handler. What it returns is what Nest sends, so piping operators onto `next.handle()` changes the response. `map` only sees successful values: when the handler throws `NotFoundException`, the Observable errors, `map` is skipped, and Nest's exception layer sends the usual 404 body. The envelope therefore never wraps errors. `tap({ next, error })` lets the timing interceptor set its header in both cases; the header is set before the response is written, so it appears on 404s as well.

`EnvelopeInterceptor` reads `@Raw()` with `getAllAndOverride`, the same pattern as `@Public()` in lesson 10, and returns `next.handle()` unchanged for raw routes. `RedactInterceptor` gets its key list by injection (`@Inject(REDACTED_KEYS)`), which is what lets the test replace it. `redact` rebuilds arrays and plain objects, so the service's stored records keep their fields; deleting keys in place would remove the password hash from the "database". It stops at objects that are not plain (such as `Date`), which it returns as they are.

All three are registered with `APP_INTERCEPTOR`, so they apply to every controller and are created with injection. Async handlers work unchanged: Nest turns a returned promise into an Observable before your operators run.
