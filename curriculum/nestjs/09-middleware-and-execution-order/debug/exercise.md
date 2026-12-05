---
title: Requests that never arrive
kind: debug
---

Admin routes pass through three middleware: a maintenance switch (`x-maintenance: on` → `503`), a request id (on the request and the response), and an audit entry `"<METHOD> <url> <request id>"` recorded in `AuditLog`. Public routes have none of them.

Right now, every admin request hangs until the client gives up. Once requests complete, they fail with `500`. Once *that* is fixed, the audit log records `undefined` instead of the request id. Each fix reveals the next problem.

## Hints

- Concept: middleware must call `next()` or end the response; Nest injects constructor dependencies only into classes it has metadata for; `apply(A, B, C)` runs the middleware in that order.
- Approach: in each middleware, follow every path through `use` and check that it either responds or continues. For the `500`, ask where `this.audit` comes from. For the `undefined` id, write down which middleware runs first.
- Mechanism: add `next();` (and `return` after responding) in `MaintenanceMiddleware`; add `@Injectable()` to `AuditMiddleware`; apply `RequestIdMiddleware` before `AuditMiddleware`.

## On success

You fixed the three ways middleware most often breaks: it stops the request, it is constructed without its dependencies, or it runs before the data it needs exists.

## Solution notes

1. **`MaintenanceMiddleware` never called `next()`** when maintenance was off, so Nest never reached the remaining middleware or the handler, and the response was never sent — the request hung until the client's timeout. Every path through a middleware must either send a response or call `next()`; the solution also returns right after sending the `503`, so `next()` is not called on a finished response.
2. **`AuditMiddleware` had no `@Injectable()`.** Without a decorator, TypeScript emits no constructor metadata for the class, so Nest could not tell that it needed an `AuditLog` and constructed it without one; `this.audit.record` then threw a `TypeError`, which became a `500`. Middleware with dependencies must be `@Injectable()`.
3. **The order was `Maintenance, Audit, RequestId`.** `apply` runs middleware left to right, so the audit entry was written before the request id existed. Putting `RequestIdMiddleware` before `AuditMiddleware` fixes it; maintenance stays first, so rejected requests are not audited at all.
