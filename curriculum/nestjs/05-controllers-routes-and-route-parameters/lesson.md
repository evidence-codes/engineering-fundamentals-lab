---
id: nest-05
title: Controllers, routes, and route parameters
minutes: 60
prerequisites: [nest-04]
status: draft
---

## Objectives

- Map HTTP methods and paths to controller methods with `@Controller`, `@Get`, `@Post`, `@Delete` and friends, and predict which handler a request reaches.
- Extract input with `@Param`, `@Query`, `@Body` and `@Headers`, and convert it with built-in pipes such as `ParseIntPipe` and `DefaultValuePipe`.
- Choose correct status codes (`201` for creation, `204` for no content, `404` via exceptions) and let exceptions — not hand-built error bodies — express failures.
- Keep controllers thin: translate HTTP into a service call and back.

## Recall before reading

- From lesson 2: in which lifecycle stage do pipes run, and what do they do?
- From TypeScript lesson 4: what type does a value read from a URL have before any parsing?
- What is the difference between a path parameter (`/users/42`) and a query parameter (`/users?page=2`)? When would you use each?

## Why this matters

Controllers are the API surface other teams and clients depend on. Small mistakes there have outsized effects: a route declared in the wrong order makes `/books/count` unreachable; a query parameter used without conversion turns page arithmetic into string concatenation; a `try/catch` that returns `{ error }` with status 200 hides failures from every client, monitor and retry policy. Nest's decorators and pipes make the right behaviour concise — but only if you know how routes are matched, what types parameters really have, and how exceptions become responses.

## Explanation

### Routes

```ts
@Controller('books')                     // prefix: /books
export class BooksController {
  @Get()            list() {}            // GET    /books
  @Get('count')     count() {}           // GET    /books/count
  @Get(':id')       findOne() {}         // GET    /books/:id
  @Post()           create() {}          // POST   /books     (201 by default)
  @Delete(':id')    remove() {}          // DELETE /books/:id
}
```

**Order matters.** Routes are registered in declaration order, and the first match wins. If `@Get(':id')` came before `@Get('count')`, a request for `/books/count` would match `:id` with `id = "count"`. Declare static paths before parameterised ones.

### Reading input

```ts
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {}

@Get()
list(
  @Query('author') author: string | undefined,
  @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
) {}

@Post()
create(@Body() body: { title: string; author: string }) {}

@Get('me')
me(@Headers('authorization') auth?: string) {}
```

Path, query and header values arrive as **strings** (or `undefined`). The TypeScript annotation `id: number` does *not* convert anything — it only tells the compiler what you promise. Without `ParseIntPipe`, `id` is the string `"7"` at runtime, `id === 7` is false and `page + 1` is `"21"`. Pipes perform the conversion and reject invalid input with `400 Bad Request`. `DefaultValuePipe` supplies a value when the parameter is missing; it must come before `ParseIntPipe`.

The body of a JSON request is parsed into an object, but nothing validates its shape yet — DTOs and `ValidationPipe` (lessons 7–8) do that.

### Status codes and responses

- Return a value (or a promise of one): Nest serialises it as JSON with `200`, or `201` for `@Post`.
- `@HttpCode(204)` for handlers that return nothing, such as deletions.
- Throw `HttpException` subclasses for failures: `NotFoundException` (404), `BadRequestException` (400), `ConflictException` (409). The exception filter formats them consistently.

Avoid catching exceptions in controllers to return `{ error: ... }`: the status stays `200`, so clients and monitoring believe the request succeeded. Avoid `@Res()` unless you need streaming; injecting the raw response opts the handler out of interceptors and standard serialisation.

### Thin controllers

A controller method should: extract and convert input, call one service method, and return its result. Filtering, persistence and business rules belong in the service, where they can be tested without HTTP and reused by other entry points (queues, CLI commands, scheduled jobs).

## Worked example

**Task.** `GET /orders?status=open&page=2` returns a page of orders and the next page number.

```ts
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Get()
  list(
    @Query('status') status: string | undefined,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    const items = this.orders.find({ status, page });
    return { items, page, nextPage: page + 1 };
  }
}
```

**Reasoning.**

- `status` is optional, so its type admits `undefined` and no pipe is needed; the service decides what "no filter" means.
- `page` goes through `DefaultValuePipe(1)` then `ParseIntPipe`: a missing `page` becomes `1`, `"2"` becomes `2`, and `"two"` is rejected with 400 before the handler runs.
- `page + 1` is numeric addition because the pipe produced a number. Without it, the response would contain `"nextPage": "21"`.
- The controller does not filter or paginate itself; it passes intent to `OrdersService.find`.

## Guided practice

1. In the challenge, write the routes in the order listed in the specification, then run the tests. If `/books/count` fails, check its position relative to `:id`.
2. Implement `GET /books` without `ParseIntPipe` on `limit` and log `typeof limit`. Then add the pipes.
3. Make `DELETE` return the deleted book and read the failing status-code test; then use `@HttpCode(204)` and return nothing.

## Common mistakes

- **Parameterised routes before static ones.** `:id` swallows `count`, `search` and `me`.
- **Trusting parameter type annotations.** They do not convert; pipes do.
- **Catching exceptions to return error objects with `200`.** Let exceptions propagate to the exception filter.
- **Business logic in controllers.** It cannot be reused or tested without HTTP.
- **`@Res()` for ordinary responses.** It bypasses interceptors and serialisation.

## Cross-language connection

Go's `net/http` router (Go 1.22+) uses patterns like `GET /books/{id}`, and `r.PathValue("id")` returns a **string** — conversion with `strconv.Atoi` and the `400` response are written by hand (Go lesson 30). Go's mux picks the *most specific* pattern regardless of registration order, so `/books/count` beats `/books/{id}` there, whereas Express-based Nest matches in declaration order. The principle that URL input is untyped text to be parsed at the boundary is the same in both.

## Trace before running

### Which handler answers each request?

```ts
@Controller('users')
class UsersController {
  @Get(':id') one(@Param('id') id: string) { return `one:${id}`; }
  @Get('me') me() { return 'me'; }
  @Get() all() { return 'all'; }
}
```

Requests: `GET /users`, `GET /users/me`, `GET /users/42`.

**Answer.** `all`, `one:me`, `one:42`. `GET /users/me` matches `:id` first, because it was declared first; the `me` handler is unreachable. Moving `@Get('me')` above `@Get(':id')` makes `/users/me` return `me`.

### What does `GET /items?page=2` return?

```ts
@Get()
list(@Query('page') page: number) {
  return { page, next: page + 1, isTwo: page === 2 };
}
```

**Answer.** `{ "page": "2", "next": "21", "isTwo": false }`. The annotation `number` converts nothing: `page` is the string `"2"`, so `+` concatenates and `===` compares a string with a number. `@Query('page', ParseIntPipe)` gives `{ "page": 2, "next": 3, "isTwo": true }`.

## Explain-back

- Explain how Nest decides which handler serves a request, and why declaration order matters.
- Explain why `@Param('id') id: number` is a lie without a pipe, and what `ParseIntPipe` and `DefaultValuePipe` do.
- Explain why catching an exception in a controller and returning `{ error }` is harmful, and what to do instead.

## Review

- immediate: From memory, write a controller with list, count, find-one, create and delete routes in a safe order, with the right pipes and status codes.
- 1d: Predict the handler and status for six requests against a controller with overlapping routes.
- 7d: Explain to a Go developer how Nest's route matching and parameter conversion differ from Go's `ServeMux`.
- 30d: Review a controller you know and move any business logic into its service.
