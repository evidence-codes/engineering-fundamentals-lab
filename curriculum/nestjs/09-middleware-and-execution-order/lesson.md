---
id: nest-09
title: Middleware and execution order
minutes: 60
prerequisites: [nest-08]
status: draft
---

## Objectives

- Write class middleware that implements `NestMiddleware`, and explain what `next()` does.
- Apply middleware to chosen routes with `MiddlewareConsumer`: `forRoutes`, `exclude`, and the order of `apply` arguments and calls.
- Place middleware correctly in the request lifecycle — middleware, guards, interceptors, pipes, handler, exception filters — and predict what each layer can see.
- Do work after the response is sent with `res.on('finish', …)`, and explain why the final status is not known earlier.
- Recognise the classic middleware bugs: a request that never continues, a dependency that is never injected, and middleware that runs before the data it needs.

## Recall before reading

- From lesson 2: in which order does Nest process a request, from the moment Express receives it to the moment the response is written?
- From lesson 8: what does a pipe receive that middleware does not?
- From lesson 1: what has to be true of a class for Nest to inject its constructor parameters?

## Why this matters

Some work belongs to *every* request, or to whole groups of routes, rather than to one handler: request ids for tracing, access logs, maintenance switches, CORS and body limits, rate limiting. Middleware is Nest's place for that work. It runs first, before Nest has decided which handler or guard applies, which makes it ideal for cross-cutting plumbing and wrong for anything that needs to know about the route's decorators. Its contract is also unforgiving: forget `next()` and requests hang with no error at all; register it in the wrong order and it reads data that does not exist yet.

## Explanation

### A middleware class

```ts
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class TimingMiddleware implements NestMiddleware {
  constructor(private readonly metrics: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const started = performance.now();
    res.on('finish', () => {
      this.metrics.record(req.method, req.originalUrl, res.statusCode, performance.now() - started);
    });
    next();
  }
}
```

`use` receives the underlying Express request and response objects and a `next` function. Calling `next()` hands the request to the next middleware, or to Nest's routing if this was the last one. Not calling it — and not sending a response — leaves the request waiting forever: no error, no log, just a client timeout.

Middleware classes are created by Nest's container, so `@Injectable()` is needed for constructor injection, exactly like a service. A middleware without dependencies can also be a plain function: `export function cors(req, res, next) { …; next(); }`.

### Applying middleware

```ts
@Module({ controllers: [ApiController, RootController], providers: [MetricsService] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(RequestIdMiddleware).forRoutes('*');
    consumer
      .apply(TimingMiddleware, AuditMiddleware)        // run in this order
      .exclude('api/health')
      .forRoutes(ApiController);                        // every route of the controller
  }
}
```

- `forRoutes` accepts path strings (`'*'`, `'admin'`, which also matches its sub-paths), route objects (`{ path: 'orders', method: RequestMethod.POST }`) or controller classes. A controller class is the most robust choice: routes added to it later are covered automatically.
- `exclude` removes specific routes from that `apply` call.
- Middleware runs in the order of the `apply` calls, and within one call, in the order of its arguments.

### Where middleware sits in the request lifecycle

```
request → middleware → guards → interceptors (before) → pipes → handler
        → interceptors (after) → exception filters → response
```

Consequences you can rely on:

- Middleware runs for requests that a guard later rejects with `403`, or that fail validation with `400`. It is the right place for an access log that must see every request.
- When middleware runs, the handler has not chosen a status code. `res.statusCode` is still `200`, so a log written in `use` would record every request as successful. Register a `finish` listener and read the status there.
- Middleware does not know which handler will run or what decorators it has. Anything that depends on route metadata — "is this route public?", "which role does it need?" — belongs in a guard (lesson 10) or an interceptor (lesson 11).

### Ending the request in middleware

```ts
use(req: Request, res: Response, next: NextFunction): void {
  if (this.flags.isOn('maintenance')) {
    res.status(503).json({ message: 'down for maintenance' });
    return;                         // do not call next() after responding
  }
  next();
}
```

A middleware may answer the request itself. It must then **not** call `next()`, or later layers will try to write a second response (*Cannot set headers after they are sent to the client*).

## Worked example

**Task.** Limit each client to 100 requests per minute on the public API, keyed by API key, and tell clients how many requests they have left.

```ts
@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(private readonly limiter: RateLimiter) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const key = String(req.headers['x-api-key'] ?? req.ip);
    const { allowed, remaining } = this.limiter.take(key, Date.now());
    res.setHeader('x-ratelimit-remaining', String(remaining));
    if (!allowed) {
      res.status(429).json({ message: 'too many requests' });
      return;
    }
    next();
  }
}

// in AppModule.configure
consumer.apply(RequestIdMiddleware, RateLimitMiddleware).forRoutes(PublicApiController);
```

**Reasoning.**

- Rate limiting must happen before any expensive work and for every request, so middleware is the right layer — even requests that would fail authentication count.
- The `RateLimiter` is an injected service, so its state is shared by every request and replaceable in tests.
- Both paths through `use` are complete: `429` with a `return`, or `next()`.
- `RequestIdMiddleware` is applied first so that rejected requests still carry an id the client can report.

## Guided practice

1. In the challenge, write `RequestIdMiddleware` and apply it to `'*'`. Check a response header before writing the access log.
2. Write `AccessLogMiddleware` so that it records inside `use`, run the tests, and read which statuses are wrong. Then move the recording into a `finish` listener.
3. Swap the order of the two `apply` calls. Which test fails, and which line of the log shows why?

## Common mistakes

- **A path through `use` that neither responds nor calls `next()`.** The request hangs with no error.
- **Calling `next()` after sending a response.** Later layers try to respond again.
- **Middleware with constructor dependencies but no `@Injectable()`.** The dependencies are never injected.
- **Reading `res.statusCode` inside `use`.** The status is not decided yet; use `res.on('finish', …)`.
- **Route-aware logic in middleware.** Middleware cannot see the handler's decorators; use a guard or an interceptor.
- **Applying middleware in the wrong order.** `apply` order is execution order.

## Cross-language connection

Express middleware (which Nest middleware wraps) is the same `(req, res, next)` pattern, so everything here applies to plain Node.js servers too. Go's `net/http` (Go lesson 26) builds middleware by wrapping handlers: `func Logging(next http.Handler) http.Handler` returns a handler that does work and calls `next.ServeHTTP(w, r)`; forgetting that call has the same effect as forgetting `next()`. To log a final status in Go you wrap the `ResponseWriter` to capture `WriteHeader`, because — as here — the status is decided after the middleware runs.

## Trace before running

### Which entries does the log contain after `GET /orders` without an API key?

```ts
consumer.apply(LogMiddleware).forRoutes(OrdersController);

@Injectable()
export class LogMiddleware implements NestMiddleware {
  constructor(private readonly log: LogStore) {}
  use(req: Request, res: Response, next: NextFunction) {
    this.log.add(`start ${res.statusCode}`);
    res.on('finish', () => this.log.add(`end ${res.statusCode}`));
    next();
  }
}

@Controller('orders')
@UseGuards(ApiKeyGuard)            // rejects requests without x-api-key with 403
export class OrdersController { @Get() list() { return []; } }
```

**Answer.** `start 200` and then `end 403`. Middleware runs before the guard, when the status is still the default `200`; the guard then rejects the request, and the `finish` listener sees the final `403`.

### What happens to `GET /reports` with this middleware?

```ts
use(req: Request, res: Response, next: NextFunction) {
  if (req.headers['x-beta'] === 'yes') {
    next();
  }
}
```

**Answer.** Requests **with** `x-beta: yes` reach the handler. Requests without it hang: `use` returns without responding and without calling `next()`, so nothing ever writes a response. The client eventually times out; the server reports no error.

## Explain-back

- Explain what `next()` does, and the two ways a middleware can finish its job correctly.
- Explain why an access log that must include `403` responses belongs in middleware and must record in a `finish` listener.
- Explain why middleware cannot decide whether a route is public, and which layer should.

## Review

- immediate: Write a middleware that adds a response header and apply it to one controller, excluding one route.
- 1d: Predict the order of log lines for a request that passes two middleware and is rejected by a guard.
- 7d: Explain to a Go developer how Nest middleware maps to wrapping an `http.Handler`.
- 30d: Audit a real Nest app's middleware for paths that neither respond nor call `next()`.
