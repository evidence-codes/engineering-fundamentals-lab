---
id: nest-11
title: Interceptors and response transformation
minutes: 70
prerequisites: [nest-10]
status: draft
---

## Objectives

- Explain where interceptors run in the request lifecycle and how they wrap the handler on the way in and on the way out.
- Transform responses with RxJS operators on `next.handle()` (`map`, `tap`), and explain why errors bypass `map`.
- Short-circuit a handler (caching) and know which requests may be short-circuited safely.
- Register interceptors globally with `APP_INTERCEPTOR`, per controller or per handler, and combine them with metadata such as `@Raw()`.
- Choose between an interceptor, middleware, a guard and an exception filter for a cross-cutting concern.

## Recall before reading

- From lesson 9: what can middleware do that a guard cannot, and what can a guard know that middleware does not?
- From lesson 10: how does a guard read `@Public()` metadata from a handler or its controller?
- From TypeScript lesson 7: what is the difference between a function that returns a value and one that returns a promise of it?

## Why this matters

Some behaviour belongs to every response rather than to any one handler: a consistent envelope, timing headers, removing sensitive fields, caching, logging how long each handler took. Putting it in each controller copies it dozens of times and guarantees that one copy is wrong. Interceptors are Nest's place for it. They are the only lifecycle component that sees both the request *and* the handler's result, so they can measure, transform or replace the result. They are also easy to get subtly wrong: a cache keyed incompletely returns another request's data, and a "redaction" that mutates the result deletes fields from the data source.

## Explanation

### The shape of an interceptor

```ts
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const started = Date.now();                                   // before the handler
    return next.handle().pipe(                                    // the handler runs when Nest subscribes
      tap(() => console.log(`handled in ${Date.now() - started}ms`)),  // after it succeeds
    );
  }
}
```

`next.handle()` returns an RxJS **Observable** that will produce the handler's result. If the handler returns a plain value or a promise, Nest converts it. Whatever Observable `intercept` returns is what Nest sends. So:

- code before `next.handle()` runs on the way in;
- operators in `.pipe(...)` run on the way out;
- not calling `next.handle()` at all means the handler never runs.

RxJS 7 operators are functions imported from `'rxjs'` and passed to `.pipe(...)`; `observable.map(...)` does not exist.

### Where interceptors run

```
middleware → guards → interceptors (in) → pipes → handler → interceptors (out) → exception filters → response
```

With several interceptors, the first registered is the outermost: it runs first on the way in and last on the way out. Global interceptors (`APP_INTERCEPTOR`) wrap controller-level ones (`@UseInterceptors` on the class), which wrap handler-level ones.

### Transforming results: `map`

```ts
return next.handle().pipe(map(data => ({ data })));
```

`map` receives the handler's successful result and returns a replacement. When the handler throws, the Observable emits an **error** instead, `map` is skipped, and the exception filter (lesson 12) produces the response. So an envelope interceptor never wraps errors — which is usually what you want, since error bodies have their own contract.

Transform by building new values. `delete data.passwordHash` inside `map` deletes it from whatever object the service returned — possibly the cached or stored record.

### Side effects: `tap`

`tap(fn)` runs `fn` with each value and passes the value on unchanged. `tap({ next, error })` also runs on errors, which is how a timing interceptor can stamp failed responses too. Headers must be set before the response is written; both callbacks run before that happens.

### Short-circuiting: caching

```ts
intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
  const request = context.switchToHttp().getRequest<Request>();
  if (request.method !== 'GET') return next.handle();
  const key = request.originalUrl;
  if (this.cache.has(key)) return of(this.cache.get(key));    // the handler does not run
  return next.handle().pipe(tap(value => this.cache.set(key, value)));
}
```

`of(value)` creates an Observable of an existing value. Two rules make caching safe:

- **Only cache safe methods** (GET, HEAD). A cached POST replays a side effect's result without performing it.
- **The key must contain everything the response depends on**: the path, the query string, and — for per-user data — the user. A key without the user is a data leak.

Real applications use `@nestjs/cache-manager`, which adds expiry and shared stores; the rules are the same.

### Interceptor, middleware, guard or filter?

| Concern | Use | Because |
|---|---|---|
| Reject unauthenticated requests | guard | runs before pipes; decides yes/no |
| Request IDs, raw body handling | middleware | runs for every route, before routing |
| Response envelope, timing, redaction, caching | interceptor | sees the handler's result |
| Turning exceptions into error responses | exception filter | lesson 12 |

## Worked example

**Task.** Return `createdAt` timestamps as ISO strings and add a `Deprecation` header to the old `/v1` controller, without changing either controller.

```ts
@Injectable()
export class DatesToIsoInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map(toIso));
  }
}

function toIso(value: unknown): unknown {
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(toIso);
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toIso(v)]));
  }
  return value;
}

@Injectable()
export class DeprecationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    context.switchToHttp().getResponse<Response>().setHeader('Deprecation', 'true');
    return next.handle();
  }
}

@UseInterceptors(DeprecationInterceptor)
@Controller('v1/orders')
export class OrdersV1Controller { /* unchanged */ }
```

**Reasoning.**

- `DatesToIsoInterceptor` is a pure `map`: it builds new arrays and objects, so the service's data is untouched.
- `DeprecationInterceptor` only sets a header on the way in, then returns `next.handle()` unchanged. Forgetting `return` would be a compile error (TS2355), because Nest needs the Observable.
- The header interceptor is scoped with `@UseInterceptors` to one controller; the date conversion would be registered globally with `APP_INTERCEPTOR`.

## Guided practice

1. In the challenge, write `TimingInterceptor` with `tap(stamp)` first and run the tests. Which response lacks the header, and why does `tap({ next, error })` fix it?
2. Write `EnvelopeInterceptor`. Predict the body of `GET /users/99` and explain why it is not wrapped.
3. Write `redact` so that it returns new objects. How would the "stored users keep their fields" test fail if it deleted keys instead?

## Common mistakes

- **Forgetting to return `next.handle()`** — or returning something else — when the handler should run.
- **Calling RxJS operators as methods** (`.map`, `.tap`): use `.pipe(map(...))`.
- **Mutating the result in `map`.** It can change stored or cached data.
- **Caching non-GET requests, or keying by path alone.** Replayed side effects and leaked data.
- **Expecting `map` to see errors.** Use `tap({ error })` or `catchError`, or an exception filter.
- **Doing per-response work in each controller** instead of one interceptor.

## Cross-language connection

In Go, the same wrapping is an `http.Handler` that calls the next handler and inspects what it wrote, often through a custom `http.ResponseWriter` that records the status and body (Go lesson 39 covers middleware). Rust web frameworks use layers built on the `tower` crate's `Service` trait, which wrap an inner service and can transform its future's output. Nest's interceptors are distinctive in giving you the handler's return value as an object before serialisation, rather than the bytes already written. That makes transformation easy, and it also makes it easy to change data by accident, because the object may be shared.

## Trace before running

### What does the client receive?

```ts
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map(data => ({ data })));
  }
}

@Get(':id')
one(@Param('id', ParseIntPipe) id: number) {
  throw new NotFoundException(`Item ${id} not found`);
}
```

The request is `GET /items/7`, with the interceptor registered globally.

**Answer.** Status 404 with `{"statusCode":404,"message":"Item 7 not found","error":"Not Found"}`. The handler threw, so the Observable errors, `map` never runs, and the exception layer builds the body.

### In which order are the lines logged?

```ts
// A is registered with APP_INTERCEPTOR; B with @UseInterceptors on the controller.
class A implements NestInterceptor {
  intercept(_c: ExecutionContext, next: CallHandler) {
    console.log('A in');
    return next.handle().pipe(tap(() => console.log('A out')));
  }
}
class B implements NestInterceptor {
  intercept(_c: ExecutionContext, next: CallHandler) {
    console.log('B in');
    return next.handle().pipe(tap(() => console.log('B out')));
  }
}
// the handler logs 'handler'
```

**Answer.** `A in`, `B in`, `handler`, `B out`, `A out`. Global interceptors wrap controller-level ones; results travel back out through the layers in reverse order.

## Explain-back

- Explain what `next.handle()` returns and how operators in `.pipe(...)` change the response.
- Explain why an envelope interceptor does not wrap error responses.
- Explain the two rules for a safe caching interceptor, with the bug each rule prevents.

## Review

- immediate: Write an interceptor that wraps results in `{ data }` unless the route is marked `@Raw()`.
- 1d: Draw the lifecycle with two interceptors and mark where `map`, `tap` and an exception filter act.
- 7d: Explain why `redact` must build new objects, using a cached or stored record as the example.
- 30d: Find a concern repeated across controllers in a project you know and decide whether it belongs in an interceptor, middleware, a guard or a filter.
