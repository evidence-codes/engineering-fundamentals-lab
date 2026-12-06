---
title: The error contract with holes in it
kind: debug
---

A newsletter API promises that every error looks like `{ statusCode, code, message }`, plus `details` for validation failures:

- `code` is `bad_request` for 400, `not_found` for 404, and `internal_error` for anything else.
- An invalid email gets `400`, the message `Validation failed`, and `details: ["email must be an email"]`.
- A crash gets `500` with the message `Internal server error`, never the internal message.

The filter does not compile. Once it does, the tests show where the contract is broken.

## Hints

- Concept: a filter registered with `@Catch()` receives `unknown` exceptions, and must narrow them before use; `@Catch(SomeType)` only receives that type. A `Record<number, string>` lookup produces a plain `string`, not a literal union. `ValidationPipe` puts its messages in the exception's response object, not in `exception.message`.
- Approach: fix the two compile errors from their messages. Then compare `@Catch(HttpException)` with what the crash test throws, and print `exception.getResponse()` for a validation failure.
- Mechanism: `exception instanceof HttpException ? exception.getStatus() : 500`; `Record<number, ErrorCode>`; `@Catch()`; `const payload = exception.getResponse()` and `details: payload.message` when it is an array.

## On success

There is no error the API can produce that escapes its contract.

## Solution notes

1. **`exception.getStatus()` on an `unknown` value** is TS18046, *'exception' is of type 'unknown'*. A catch-all filter can receive anything, including non-errors, so narrowing with `instanceof HttpException` comes first.
2. **`const CODES: Record<number, string>`** made `CODES[statusCode]` a `string`, which is not assignable to `ErrorCode`: TS2322. Typing the table as `Record<number, ErrorCode>` keeps the contract checked where the codes are defined.
3. **`@Catch(HttpException)`** limited the filter to HTTP exceptions. The `TypeError` from `stats()` bypassed it, and Nest's default handler answered with its own body, `{"statusCode":500,"message":"Internal server error"}`, without `code`. `@Catch()` makes the filter catch everything, and the existing `instanceof` check gives non-HTTP errors the generic 500 body.
4. **Validation details were lost.** `exception.message` for `ValidationPipe`'s `BadRequestException` is just `"Bad Request Exception"`; the individual messages are in `getResponse().message` as an array. The filter now detects the array and returns it as `details` with the message `Validation failed`.
