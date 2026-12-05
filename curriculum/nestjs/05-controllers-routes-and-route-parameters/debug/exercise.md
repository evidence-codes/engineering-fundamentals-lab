---
title: The controller that answers the wrong question
kind: debug
---

The items API should behave like this:

- `GET /items/search?q=ke` → `200`, items whose name contains `q`.
- `GET /items?page=2&size=2` → `200`, `{ "items": [...], "page": 2, "nextPage": 3 }`. `page` defaults to 1 and `size` to 2.
- `GET /items/:id` → `200` with the item, or **`404`** if it does not exist.

Everything compiles, and every route answers — wrongly. There are **three** defects in the controller. For each failing test, look at the actual status and body first, and decide which controller responsibility failed: *routing*, *input conversion* or *error reporting*.

## Hints

- Concept: Express matches routes in declaration order, URL inputs are strings until a pipe converts them, and only exceptions produce error status codes.
- Approach: `GET /items/search` returns 400 — which handler answered it? The page test shows `"nextPage": "21"` — what type is `page`? The missing-item test receives 200 — where did the 404 go?
- Mechanism: declare `@Get('search')` before `@Get(':id')`; use `new DefaultValuePipe(1), ParseIntPipe` on `page` (and the same for `size` with 2); remove the `try/catch` so `NotFoundException` reaches Nest's exception filter.

## On success

You fixed a routing bug, a conversion bug and a swallowed error — the three controller mistakes that most often reach production unnoticed.

## Solution notes

1. **Routing.** `@Get(':id')` was declared before `@Get('search')`, so `/items/search` matched `:id`, and `ParseIntPipe` rejected `"search"` with `400`. Declaring static routes first fixes it.
2. **Conversion.** `@Query('page') page: number` was a string at runtime. `(page - 1) * size` happened to work through JavaScript coercion, which hid the bug, but `page + 1` concatenated to `"21"` and the response echoed `"page": "2"`. `DefaultValuePipe` plus `ParseIntPipe` produce real numbers and reject garbage with `400`.
3. **Error reporting.** The `try/catch` turned `NotFoundException` into `{ error: 'not found' }` with status `200`. Clients, caches and monitoring treat that as success. Letting the exception propagate gives a `404` with Nest's standard error body.
