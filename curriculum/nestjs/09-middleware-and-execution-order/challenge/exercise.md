---
title: Request ids and an access log
kind: challenge
---

The controllers, the `ApiKeyGuard` and the `AccessLog` store are written. Add two middleware classes and apply them in `AppModule`:

- **`RequestIdMiddleware`** — for **every** route. If the request has an `x-request-id` header of 8–64 letters, digits or hyphens, reuse it; otherwise generate one with `randomUUID()`. Put the id on `req.headers['x-request-id']` (handlers read it from there) and on the response's `x-request-id` header, then continue.
- **`AccessLogMiddleware`** — for the routes of `ApiController` **except** `api/health`. When the response has been sent, record `{ method, path, status, requestId }` in `AccessLog`, where `path` is the original URL and `status` the final status code. Requests that the guard rejects (`403`) or that end in `404` must be logged too, with the same request id the client received.

`AppModule` must implement `NestModule` and apply the middleware in `configure`.

## Hints

- Concept: middleware runs before guards, pipes and handlers, for the routes it is applied to, and must call `next()` to let the request continue; the final status is only known once the response has finished.
- Approach: write `RequestIdMiddleware` first and apply it to `'*'`. Then write the access log so that it captures the method, URL and request id when it runs, and records the entry in a `res.on('finish', ...)` callback. Apply it with `.exclude('api/health').forRoutes(ApiController)`, after the request-id middleware.
- Mechanism: `typeof incoming === 'string' && /^[A-Za-z0-9-]{8,64}$/.test(incoming) ? incoming : randomUUID()`; `res.setHeader('x-request-id', id)`; `res.on('finish', () => this.log.record({ method, path: originalUrl, status: res.statusCode, requestId }))`; `export class AppModule implements NestModule { configure(consumer: MiddlewareConsumer) { ... } }`.

## On success

Every request now has an id that follows it from the client through the handler to the log — including requests that never reach a handler.

## Solution notes

`RequestIdMiddleware` validates the incoming id before trusting it, so a client cannot inject arbitrary text (spaces, separators, very long values) into logs and headers. It writes the id to both the request and the response, then calls `next()` exactly once.

`AccessLogMiddleware` reads the request id when it runs, which works only because the request-id middleware was applied first: `configure` applies middleware in the order of the `apply` calls. It records in a `finish` listener, because when middleware runs, the guard has not decided yet and the status is still `200`; logging there would record every rejected request as a success. The guard's `403` and the handler's `404` happen after both middleware, which is the execution order the lesson describes: middleware → guards → pipes → handler.

`forRoutes(ApiController)` ties the log to that controller's routes, so a new route added to the controller is logged automatically; `exclude('api/health')` keeps health checks out of the log. **Alternative:** an interceptor (lesson 11) can also time and log requests, but it only sees requests that pass the guards.
