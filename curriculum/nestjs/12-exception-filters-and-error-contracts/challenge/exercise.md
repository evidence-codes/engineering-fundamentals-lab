---
title: One error contract for the whole API
kind: challenge
---

Clients of the orders API should only ever see one error shape:

```json
{ "statusCode": 404, "code": "not_found", "message": "Order o-9 does not exist", "path": "/orders/o-9" }
```

Implement `codeFor` and `ApiExceptionFilter`, and register the filter for the whole application.

- `codeFor(status)`: 400 `bad_request`, 401 `unauthorized`, 403 `forbidden`, 404 `not_found`, 409 `conflict`, 422 `unprocessable`, 429 `too_many_requests`; any other status below 500 `client_error`; 500 and above `internal_error`.
- The filter catches **every** exception:
  - Nest's `HttpException`s (including `ForbiddenException`, unknown routes and validation failures) keep their status and message. A validation failure has the message `Validation failed` and a `details` array with the validator's messages.
  - `NotFoundError` → 404, `ConflictError` → 409, with their messages.
  - Anything else → 500 `internal_error` with the message `Internal server error`. The original error is recorded in `ErrorLog` with the path and never sent to the client.
- `path` is the requested URL including the query string. Only validation failures have `details`.

## Hints

- Concept: an exception filter turns exceptions into responses. `@Catch()` with no arguments catches everything, including errors that are not HTTP exceptions. The filter is the last step of the request lifecycle, so it sees errors thrown by guards, pipes, interceptors and handlers alike.
- Approach: build the body in a helper that checks `instanceof HttpException` first, then the domain errors, then falls back to 500. For HTTP exceptions, look at `getResponse()`: `ValidationPipe` puts an array of messages there. Register with `APP_FILTER` so that the filter can receive `ErrorLog` by injection.
- Mechanism: `host.switchToHttp().getRequest<Request>().originalUrl`; `exception.getStatus()` and `exception.getResponse()`; `'message' in payload && Array.isArray(payload.message)`; `response.status(body.statusCode).json(body)`; `{ provide: APP_FILTER, useClass: ApiExceptionFilter }`.

## On success

Every error the API can produce now has the same shape, and internal details stay internal.

## Solution notes

`@Catch()` without arguments makes the filter receive every exception, so the error contract holds even for bugs. With `@Catch(HttpException)`, a `TypeError` would fall through to Nest's built-in handler, which sends its own body. The filter narrows the `unknown` exception with `instanceof` before reading anything from it.

For an `HttpException`, `getStatus()` gives the status and `exception.message` gives the message passed to its constructor (`'The archive is read-only today'`, or Nest's `'Cannot GET /nope?x=1'` for unknown routes). `ValidationPipe` throws a `BadRequestException` whose `getResponse()` is `{ statusCode, message: string[], error }`, so an array `message` marks a validation failure and becomes `details`.

Domain errors are plain classes that do not depend on HTTP. Mapping them to statuses in one filter keeps the services free of HTTP concerns. Everything else is unexpected: the client gets a generic message, because an internal message such as a database address helps attackers and confuses users, and the original error goes to `ErrorLog` for operators. Expected errors (4xx) are not logged as unexpected. `APP_FILTER` registers the filter globally with injection; `app.useGlobalFilters(new ApiExceptionFilter(log))` in `main.ts` would need the dependency passed by hand.
