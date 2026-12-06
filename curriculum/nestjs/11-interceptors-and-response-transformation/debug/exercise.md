---
title: A cache that remembers the wrong things
kind: debug
---

An exchange-rate API has two interceptors:

- `VersionInterceptor` (global) adds `X-Api-Version: 2` to every response.
- `CacheInterceptor` (on `RatesController`) answers a repeated **GET** for the same URL — path **and** query string — from `ResponseCache`. Other methods, such as `POST /rates/recompute`, must always reach the handler.

The file does not compile. Once it does, the tests show two caching bugs.

## Hints

- Concept: `next.handle()` returns an RxJS Observable. In RxJS 7, operators are functions passed to `.pipe(...)`, not methods. `intercept` must return the Observable that Nest will send. A cache key must include everything that changes the response, and only safe methods may be cached.
- Approach: fix the two compile errors from their messages. Then compare `request.path` with the URL that was requested, and ask which HTTP methods may be answered without running the handler.
- Mechanism: `next.handle().pipe(tap(value => this.cache.entries.set(key, value)))`; `return next.handle();`; `const key = request.originalUrl;`; `if (request.method !== 'GET') return next.handle();` before reading the cache.

## On success

The cache now stores responses only for requests that are safe to repeat, under a key that identifies them completely.

## Solution notes

1. **`next.handle().tap(...)`** is TS2339, *Property 'tap' does not exist on type 'Observable<any>'*. Since RxJS 6, operators are standalone functions imported from `rxjs` and applied with `.pipe(tap(...))`. The accompanying TS7006 (*Parameter 'value' implicitly has an 'any' type*) is a consequence: with no `tap` method, nothing gives the callback's parameter a type.
2. **`VersionInterceptor`** called `next.handle()` without returning it: TS2355, *A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value*. Nest sends whatever `intercept` returns. Discarding the Observable would leave the request without a response.
3. **The cache key was `request.path`**, which excludes the query string, so `/rates?currency=USD` was answered with the cached EUR rate. `request.originalUrl` contains the path and the query. Getting a cache key wrong produces responses that are valid-looking but belong to another request. With per-user data, that is a data leak.
4. **POST responses were cached.** The second `POST /rates/recompute` replayed the first without recomputing. Only safe, idempotent reads (GET, and HEAD) may be answered from a cache; anything with side effects must reach the handler. The fix passes other methods straight through.
