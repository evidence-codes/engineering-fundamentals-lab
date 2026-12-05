---
id: nest-02
title: NestJS architecture and request lifecycle
minutes: 60
prerequisites: [nest-01]
status: draft
---

## Objectives

- Describe the roles of modules, controllers and providers, and where business logic belongs.
- List the stages of the request lifecycle — middleware, guards, interceptors, pipes, handler, exception filters — in order, and say what each stage is responsible for.
- Predict the HTTP status a request receives when several stages could reject it.
- Write a guard, an interceptor and a pipe-protected route, and verify their order with real HTTP requests.

## Recall before reading

- From lesson 1: how does Nest decide what to pass into a controller's constructor?
- In an Express or Koa app you have seen, where did authentication run relative to body parsing and validation? Why does the order matter?
- What is the difference between HTTP 400, 401, 403, 404 and 500? Which ones are the client's fault?

## Why this matters

Nest gives every cross-cutting concern a specific place in the request pipeline. Authentication belongs in a guard, input conversion in a pipe, response shaping in an interceptor, and error formatting in an exception filter. When each concern sits in its stage, the order is guaranteed: an unauthenticated user is rejected before any input is parsed, and every error has the same JSON shape. When concerns are put in the wrong stage — authorization inside a controller, validation in a guard — the application still "works" until a request arrives in an order nobody considered. Knowing the lifecycle lets you predict the response to any request before you send it.

## Explanation

### Architecture in three sentences

A **module** groups the classes of one feature and declares what it imports and exports. A **controller** translates HTTP into a method call and back: route, parameters, status code. A **provider** (a service) holds the rules, so they can be tested and reused without HTTP. Lesson 1 covered how the container wires them together; this lesson follows a request through them.

### The request lifecycle

For each incoming request Nest runs, in order:

1. **Middleware** — Express-style `(req, res, next)` functions that run before Nest's routing. They know nothing about which handler will run. Use them for request IDs, logging and raw body handling.
2. **Guards** — `canActivate(context)` returns `true` to continue. Returning `false` produces `403 Forbidden`; throwing `UnauthorizedException` produces `401`. Guards can read the handler and its metadata through `ExecutionContext`, which is what middleware cannot do.
3. **Interceptors (before)** — `intercept(context, next)` runs code before calling `next.handle()`.
4. **Pipes** — transform and validate each handler argument: `@Param('id', ParseIntPipe)` turns `"7"` into `7` or rejects `"abc"` with `400 Bad Request`.
5. **Route handler** — your controller method; usually one call to a service.
6. **Interceptors (after)** — `next.handle()` returns an RxJS `Observable` of the handler's result; operators such as `map` transform it.
7. **Exception filters** — any exception thrown at stages 2–6 is converted into a response. Nest's built-in filter turns `HttpException` subclasses into their status and JSON body, and anything else into `500 Internal Server Error`.

Binding scope adds a second ordering rule: global components run before controller-level ones, which run before method-level ones.

### A guard

```ts
@Injectable()
export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.headers['x-api-key'] !== 'secret-key') throw new UnauthorizedException('missing or invalid API key');
    return true;
  }
}
```

Node lower-cases incoming header names, so `request.headers['X-Api-Key']` is always `undefined`.

### An interceptor

```ts
@Injectable()
export class EnvelopeInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => ({ data })));
  }
}
```

`map` replaces each emitted value; `tap` only observes it. An interceptor that forgets to *return* the observable breaks the request entirely.

### Errors

Throw `NotFoundException`, `BadRequestException` and the other `HttpException` subclasses from services or controllers to choose a status. A plain `throw new Error(...)` becomes a `500` with a generic message — correct for genuine bugs, wrong for "that order does not exist". Errors bypass the interceptor's `map`, so error bodies are not wrapped by the envelope above.

### Binding

```ts
@Controller('orders')
@UseGuards(ApiKeyGuard)
@UseInterceptors(EnvelopeInterceptor)
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orders.findOne(id);
  }
}
```

## Worked example

**Task.** Predict the response to each request for the controller above, where `OrdersService.findOne` throws `NotFoundException` for unknown ids.

| Request | Response | Why |
|---|---|---|
| `GET /orders/1` with the key | `200 {"data": {...}}` | every stage passes; the interceptor wraps the result |
| `GET /orders/abc` with the key | `400` | the guard passes, then `ParseIntPipe` rejects `"abc"` |
| `GET /orders/abc` **without** the key | `401` | the guard runs before the pipe, so the id is never parsed |
| `GET /orders/99` with the key | `404 {"statusCode":404,...}` | the service throws; the filter formats it; `map` never sees a value |

**Reasoning.** The third row is the one that tests understanding of the lifecycle. If authentication were implemented as a pipe or inside the handler, an anonymous client would receive a 400 for a malformed id — revealing details about the API to someone who is not allowed to use it.

## Guided practice

1. Before running the challenge's tests, write down the expected status for each test request using the table above as a model.
2. Implement the guard first and run the tests. Which tests pass now, and why do the envelope tests still fail?
3. Add the interceptor with `tap` instead of `map`, run the tests, read the failure, then switch to `map`.

## Common mistakes

- **Authentication in middleware or in the handler.** Middleware cannot see route metadata, and handler checks run after pipes, so ordering guarantees are lost.
- **Reading mixed-case header names.** Node lower-cases them.
- **`tap` where `map` was intended, or not returning `next.handle()`.**
- **Throwing plain `Error` for expected outcomes.** Clients get `500` instead of a meaningful status.
- **Writing directly to the Express response.** It bypasses interceptors and exception filters.

## Trace before running

### In what order do these log lines appear for `GET /orders/7`?

```ts
// main.ts: app.use(logMiddleware) logs "middleware"
// AuthGuard.canActivate logs "guard"
// TimingInterceptor logs "interceptor:before" and, after the handler, "interceptor:after"
// a custom pipe on :id logs "pipe"
// OrdersController.findOne logs "handler"
```

**Answer.** `middleware`, `guard`, `interceptor:before`, `pipe`, `handler`, `interceptor:after`. Middleware runs before Nest's routing machinery; guards decide access before any argument processing; interceptors wrap pipes and the handler; pipes run immediately before the handler is called.

### What status does `GET /orders/abc` without an API key return if authentication moves from the guard into the handler body?

```ts
@Controller('orders')
export class OrdersController {
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Headers('x-api-key') key?: string) {
    if (key !== 'secret-key') throw new UnauthorizedException();
    return this.orders.findOne(id);
  }
}
```

**Answer.** `400 Bad Request`. Pipes run before the handler, so `ParseIntPipe` rejects `"abc"` before the handler's authentication check is reached. With the guard, the same request returns `401`. The ordering of stages is a security property, not just a style choice.

## Explain-back

- Walk a request through every lifecycle stage and give one concrete responsibility for each.
- Explain why authentication belongs in a guard rather than middleware, a pipe or the handler.
- Explain what happens to an exception thrown by a service, and why it is not wrapped by a `map` interceptor.

## Review

- immediate: Write the seven lifecycle stages in order from memory, then the status codes for the four requests in the worked example.
- 1d: Write a guard and an interceptor from memory and explain `map` versus `tap`.
- 7d: Given a request with a bad id, a missing key and an unknown resource all at once, explain which error the client sees and why.
