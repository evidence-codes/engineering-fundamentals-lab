---
title: One guard at the front door
kind: challenge
---

A small notes API should require a session token on every route except the ones marked `@Public()`. Implement `AuthGuard` and register it for the whole application:

- Routes marked `@Public()` — on a handler **or** on its controller — are allowed without a token.
- Every other request needs `Authorization: Bearer <token>` (the scheme in any letter case; exactly one token). The token must belong to a session in the injected `SessionStore`, and the session's `expiresAt` must be later than the injected `Clock`'s `now()`.
- A missing, malformed, unknown or expired token is answered with **401** and the header `WWW-Authenticate: Bearer`.
- For a valid token, attach `{ userId, name }` to the request as `principal`; the controllers read it.

The controllers, services and the `Public` decorator are written for you.

## Hints

- Concept: a guard decides whether a request may reach its handler. It runs after middleware and before pipes, so an anonymous request is rejected before anything validates or handles it. Returning `false` means 403 Forbidden; "who are you?" failures are 401 Unauthorized, which you signal by throwing `UnauthorizedException`.
- Approach: read the `@Public()` metadata first and return early. Then parse the header, look up the session, check its expiry, and either throw or attach the principal. Register the guard with the `APP_GUARD` token so that Nest creates it with its dependencies.
- Mechanism: `this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()])`; `context.switchToHttp().getRequest<Request>()` and `.getResponse<Response>().setHeader('WWW-Authenticate', 'Bearer')`; `{ provide: APP_GUARD, useClass: AuthGuard }` in the module's `providers`.

## On success

Every route is closed by default, opened explicitly, and the handlers know who is calling.

## Solution notes

The guard is registered with `{ provide: APP_GUARD, useClass: AuthGuard }`. That makes it global — a new controller is protected without anyone remembering to add `@UseGuards` — and lets Nest's injector construct it with `Reflector`, `SessionStore` and `Clock`, so the test's replacement providers are the ones it uses. Constructing it with `new` would bypass the overrides.

`getAllAndOverride` checks the handler first, then the controller class, so `@Public()` works at either level. Authentication failures throw `UnauthorizedException` (401) and set `WWW-Authenticate: Bearer`, which tells the client which scheme to use; returning `false` would produce 403, which means "we know who you are, and you may not". Parsing rejects other schemes, an empty token and extra words. Expiry compares with the injected clock rather than `Date.now()`, so the boundary (`expiresAt <= now` is expired) is testable. Because guards run before pipes, `/notes/abc` is 401 without a token and only reaches `ParseIntPipe` (400) once authenticated.
