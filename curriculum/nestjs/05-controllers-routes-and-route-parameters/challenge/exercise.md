---
title: A books API
kind: challenge
---

`BooksService` is complete. Write `BooksController` (mounted at `/books`) so that:

| Request | Response |
|---|---|
| `GET /books` | `200`, the books from `service.list(author, limit)`; `author` is the optional `?author=` query, `limit` the optional `?limit=` query (default **10**, must be an integer — `?limit=ten` → `400`) |
| `GET /books/count` | `200`, `{ "count": <n> }` |
| `GET /books/:id` | `200`, the book; `404` if it does not exist; `400` if `id` is not an integer |
| `POST /books` with `{ "title", "author" }` | `201`, the created book |
| `DELETE /books/:id` | `204` with an empty body; `404` if it does not exist |

The controller must **delegate** every operation to the injected `BooksService` — the tests replace the service with a fake to check this.

## Hints

- Concept: a controller only translates HTTP into service calls; route order, parameter conversion and status codes are its whole job.
- Approach: write the handlers in this order — list, count, find one, create, delete — so the static `count` route comes before `:id`. Add pipes for every numeric parameter.
- Mechanism: `@Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number`; `@Param('id', ParseIntPipe) id: number`; `@HttpCode(204)` on the delete handler. The service already throws `NotFoundException`.

## On success

Your API routes every request to the right handler, converts its input at the boundary, and reports failures with real status codes.

## Solution notes

Static routes (`count`) are declared before `:id`, so `/books/count` is not captured as an id. Every numeric input goes through `ParseIntPipe`, so the service receives numbers and invalid input is rejected with `400` before any handler code runs; `DefaultValuePipe(10)` comes first so a missing `limit` becomes `10` rather than a parse error.

`POST` returns `201` by default. `DELETE` uses `@HttpCode(204)` and returns nothing — `204` responses have no body. The controller never catches exceptions: `BooksService.find` throws `NotFoundException`, and Nest's exception filter turns it into a `404` for both `GET /books/:id` and `DELETE /books/:id`.

The delegation test overrides `BooksService` with a fake; if the controller filtered or stored books itself, the fake's results would not appear. That is the practical meaning of a thin controller: every behaviour is testable without HTTP, in the service.

**Next steps.** The `POST` body is not validated yet: `{}` would create a book with `undefined` fields. DTO classes with `ValidationPipe` (lessons 7–8) close that gap.
