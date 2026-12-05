---
title: The guard that let the wrong people in and kept the right ones out
kind: debug
---

An internal reporting API is protected by an API-key guard registered for the whole application:

- `GET /status` and `GET /status/version` are public: the whole `StatusController` is marked `@Public()`.
- `GET /reports` needs a known `x-api-key` header.
- A missing or unknown key is a **401 Unauthorized** — the client has not proven who it is.

Two problems stop it compiling. After that, the tests show two more.

## Hints

- Concept: a guard receives an `ExecutionContext` that is not HTTP-specific; `async` methods return promises; `false` from a guard means 403 Forbidden, not 401; and `@Public()` metadata can sit on a handler or on its controller.
- Approach: fix the compile errors from their messages. Then ask why the public controller's routes are refused, and compare the status code that the "unknown key" test receives with the one it expects.
- Mechanism: `Promise<boolean>` as the return type; `context.switchToHttp().getRequest<Request>()`; `this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])`; `throw new UnauthorizedException(...)` instead of `return false`.

## On success

Public routes are public at whichever level they are marked, and a missing key gets the status that tells the client to authenticate.

## Solution notes

1. **`async canActivate(...): boolean`** is TS1064: an `async` function always returns a `Promise`, so its return type must be `Promise<boolean>`. `CanActivate` allows `boolean`, `Promise<boolean>` or an `Observable<boolean>`.
2. **`context.getRequest()`** is TS2339: guards also run for microservices and WebSockets, so `ExecutionContext` exposes `switchToHttp()`, `switchToRpc()` and `switchToWs()` rather than a request directly.
3. **`reflector.get(IS_PUBLIC, context.getHandler())`** looked only at the handler. `@Public()` was on the controller class, so both status routes were refused. `getAllAndOverride` checks the handler first and falls back to the class.
4. **`return false`** makes Nest throw `ForbiddenException`, a 403. A 403 says the caller is known but not allowed; a client without valid credentials should get 401 so it knows to authenticate. Throwing `UnauthorizedException` sends 401.
