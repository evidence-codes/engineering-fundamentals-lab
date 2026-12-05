---
title: A protected, enveloped orders route
kind: challenge
---

Complete the orders feature so that `GET /orders/:id` behaves as follows:

- Requests without the header `x-api-key: secret-key` are rejected with **401**, whatever the id. Implement this in `ApiKeyGuard` by throwing `UnauthorizedException`.
- The `id` must be an integer: `GET /orders/abc` with a valid key returns **400** (use `ParseIntPipe`).
- Known orders return **200** with the body wrapped as `{ "data": <order> }`. Implement the wrapping in `EnvelopeInterceptor`, not in the controller.
- Unknown ids return **404**, produced by `OrdersService.findOne` throwing `NotFoundException`. Error bodies are not wrapped.

Bind the guard and the interceptor to `OrdersController` with `@UseGuards` and `@UseInterceptors`. The orders data is already in the service.

## Hints

- Concept: each requirement belongs to one lifecycle stage — access to a guard, conversion to a pipe, response shape to an interceptor, error status to an exception.
- Approach: implement and bind the guard first, then the pipe, then the interceptor, running the tests after each step and checking which statuses change.
- Mechanism: `context.switchToHttp().getRequest()` gives the request; headers are lower-case. The interceptor returns `next.handle().pipe(map((data) => ({ data })))`, with `map` imported from `rxjs`.
- If a request without a key returns 400 instead of 401, the key check is running after the pipe — it is not in a guard.

## On success

You placed each concern in its lifecycle stage and verified, over real HTTP, that the stages run in the order that keeps the API secure.

## Solution notes

The guard throws `UnauthorizedException` (401) rather than returning `false` (which Nest converts into 403): "you have not identified yourself" and "you are identified but not allowed" are different answers, and clients handle them differently. Because guards run before pipes, an anonymous `GET /orders/abc` receives 401, never 400.

`ParseIntPipe` converts `"1"` into the number `1` before the handler runs, so the service receives the type it declares and the handler contains no parsing code. The interceptor's `map` wraps only successful values; exceptions skip it and reach the exception filter, which is why the 404 body is Nest's standard `{ statusCode, message, error }`.

**Trade-offs.** A global guard (`APP_GUARD` or `app.useGlobalGuards`) avoids forgetting `@UseGuards` on new controllers, and is the usual production choice combined with a `@Public()` metadata decorator (lesson 13). In real systems the key would come from configuration and be compared in constant time (lessons 14–15).
