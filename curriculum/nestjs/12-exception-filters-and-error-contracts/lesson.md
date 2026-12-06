---
id: nest-12
title: Exception filters and error contracts
minutes: 70
prerequisites: [nest-11]
status: draft
---

## Objectives

- Explain how Nest turns an exception into a response, and where exception filters sit in the request lifecycle.
- Write a catch-all filter that produces one documented error shape for HTTP exceptions, validation failures, domain errors and unexpected errors.
- Keep internal error details out of responses while preserving them for operators.
- Separate domain errors from HTTP concerns, and map them to status codes in one place.

## Recall before reading

- From lesson 8: what does `ValidationPipe` throw when a body is invalid, and what does the default response look like?
- From lesson 10: which status code does a guard's `UnauthorizedException` produce?
- From lesson 11: why does an interceptor's `map` not see an exception thrown by the handler?

## Why this matters

Clients handle errors by reading them. If one endpoint sends `{ message }`, another `{ error: { code } }`, and a crash sends Nest's default body, every client must special-case each one — and usually only handles the shapes it has seen. An **error contract** is the promise that every error has the same documented shape with a stable machine-readable `code`. Exception filters are where Nest lets you keep that promise globally. The same filter is also a security boundary: an unexpected error's message often contains hostnames, SQL or file paths, and it must never reach the client.

## Explanation

### What happens to an exception

```
middleware → guards → interceptors → pipes → handler
                      ↓ an exception thrown anywhere here
                exception filters → response
```

Any exception thrown in a guard, interceptor, pipe or handler — or by the router for an unknown path — travels to the exception layer. Without your own filter, Nest's built-in filter answers:

- `HttpException` and its subclasses (`NotFoundException`, `BadRequestException`, …): the exception's status and response body;
- anything else: `500` with `{"statusCode":500,"message":"Internal server error"}`, and the error is logged.

### Writing a filter

```ts
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : 500;
    response.status(status).json({ statusCode: status, path: request.originalUrl /* … */ });
  }
}
```

- `@Catch()` with no arguments receives **every** exception; `@Catch(HttpException)` receives only that type (and subclasses), letting others fall through to the built-in filter.
- `ArgumentsHost` is the filter's view of the request, like a guard's `ExecutionContext`. Use `switchToHttp()` for HTTP.
- The filter must send the response itself. Whatever it does not send is never sent.
- The parameter is `unknown`: JavaScript can throw anything, so narrow with `instanceof` before reading properties.

### What an `HttpException` contains

```ts
new NotFoundException('Order o-9 does not exist')
// getStatus()   → 404
// message       → 'Order o-9 does not exist'
// getResponse() → { statusCode: 404, message: 'Order o-9 does not exist', error: 'Not Found' }
```

`ValidationPipe` throws a `BadRequestException` whose `getResponse().message` is an **array** of messages (`['email must be an email']`), while `exception.message` is just `'Bad Request Exception'`. A filter that wants the details must read `getResponse()`.

### Domain errors versus HTTP errors

Services should not know about HTTP status codes. Throw domain errors and map them once:

```ts
export class DomainError extends Error {}
export class NotFoundError extends DomainError {}
export class ConflictError extends DomainError {}

// in the filter
if (exception instanceof NotFoundError) return { statusCode: 404, code: 'not_found', message: exception.message };
```

The same service can then be used from a queue consumer or a CLI, where "404" means nothing.

### Unexpected errors

Anything that is neither an `HttpException` nor a known domain error is a bug or an outage. Its message is for operators: `connect ECONNREFUSED 10.0.3.7:5432` tells an attacker your database address. Send a generic 500, and record the original (with a request ID, lesson 9) in your logs. Do not log expected 4xx errors as failures, or real failures drown in noise.

### Registration and scope

| Registration | Applies to | Injection |
|---|---|---|
| `{ provide: APP_FILTER, useClass: F }` | every route | yes |
| `app.useGlobalFilters(new F(...))` | every route | no (you construct it) |
| `@UseFilters(F)` on a controller or handler | that scope | yes |

With several filters, the most specific scope runs first, and within a scope the filter whose `@Catch` type matches is used. A catch-all global filter plus narrower controller filters is a common combination.

## Worked example

**Task.** Return `429` with a `Retry-After` header for a domain-level rate limit, in the API's error contract.

```ts
export class RateLimitedError extends DomainError {
  constructor(readonly retryAfterSeconds: number) {
    super('Too many requests');
  }
}

@Catch(RateLimitedError)
export class RateLimitFilter implements ExceptionFilter {
  catch(exception: RateLimitedError, host: ArgumentsHost): void {
    const http = host.switchToHttp();
    http.getResponse<Response>()
      .setHeader('Retry-After', String(exception.retryAfterSeconds))
      .status(429)
      .json({ statusCode: 429, code: 'too_many_requests', message: exception.message, path: http.getRequest<Request>().originalUrl });
  }
}
```

**Reasoning.**

- The error carries the data the response needs (`retryAfterSeconds`), but no HTTP knowledge.
- `@Catch(RateLimitedError)` makes the filter specific, so its parameter can be typed precisely.
- The body follows the same contract as every other error, and the header tells well-behaved clients when to retry.

## Guided practice

1. In the challenge, write `codeFor` first and check it against the table in the exercise.
2. Write the filter's body builder: HTTP exceptions, then domain errors, then everything else. Where does a validation failure take a different path?
3. Register the filter with `APP_FILTER`. Which test fails if you construct it yourself without `ErrorLog`?

## Common mistakes

- **`@Catch(HttpException)` for a contract filter.** Crashes escape the contract.
- **Sending `exception.message` for unexpected errors.** Internal details leak.
- **Losing validation details** by reading `exception.message` instead of `getResponse()`.
- **Status codes in services.** Throw domain errors; map them in the filter.
- **Logging every 4xx as an error.** Expected errors are not incidents.
- **Forgetting to send a response** in a filter. The request hangs.

## Cross-language connection

Go has no exceptions: handlers return `error` values, and a common pattern is a handler type `func(w, r) error` whose wrapper maps errors to responses with `errors.As` against domain error types (Go lessons 22 and 39 cover error wrapping and middleware). Rust web services do the same with `Result<T, AppError>`, implementing a conversion from `AppError` into a response (Rust lesson 14 introduces `Result`). In both languages, which errors a function can return is part of its signature (in Go only as `error`, in Rust as a precise type). In TypeScript, anything can be thrown from anywhere, so the filter's `unknown` parameter is the honest type, and the catch-all fallback is essential.

## Trace before running

### What does the client receive?

```ts
@Catch(HttpException)
export class JsonFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    host.switchToHttp().getResponse<Response>().status(exception.getStatus()).json({ error: exception.message });
  }
}

@Get('total')
total(): number {
  return JSON.parse('{"items": ').total;
}
```

The filter is registered globally, and the request is `GET /total`.

**Answer.** `500` with Nest's default body `{"statusCode":500,"message":"Internal server error"}`. `JSON.parse` throws a `SyntaxError`, which is not an `HttpException`, so `JsonFilter` does not catch it and the built-in filter answers (and logs the error).

### What is `details`?

```ts
const exception = new BadRequestException(['name should not be empty', 'age must be an integer number']);
const payload = exception.getResponse();
console.log(exception.message, payload);
```

**Answer.** It prints `Bad Request Exception` and `{ message: ['name should not be empty', 'age must be an integer number'], error: 'Bad Request', statusCode: 400 }`. When the constructor receives an array, `exception.message` is the generic text, and the array lives in the response object's `message`.

## Explain-back

- Explain why a contract filter should use `@Catch()` rather than `@Catch(HttpException)`.
- Explain how to tell a validation failure apart from other `BadRequestException`s, and where its details are.
- Explain why unexpected errors get a generic message, and what must happen to the original error.

## Review

- immediate: Write a catch-all filter that maps HTTP exceptions, two domain errors and unknown errors to one body shape.
- 1d: List which component sends the response for an error thrown in a guard, a pipe and a handler.
- 7d: Explain to a Go developer how a Nest filter compares with a handler wrapper that maps returned errors.
- 30d: Audit an API you know for error responses that do not follow its documented shape.
