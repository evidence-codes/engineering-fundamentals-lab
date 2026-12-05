---
title: An orders service with domain errors
kind: challenge
---

`CatalogService`, `InventoryService` and the domain errors are complete. Write:

**`OrdersService.place(sku, quantity)`**, which returns the created `Order` and enforces, in this order:

1. `quantity` must be an integer of at least 1, otherwise throw `InvalidQuantityError`.
2. The product must have a price in the catalog, otherwise throw `UnknownProductError`.
3. The inventory must have at least `quantity` available, otherwise throw `OutOfStockError`. A failed order must not change the stock.
4. Reserve the stock through `InventoryService.reserve`, then create the order. `totalCents` is the unit price times `quantity`, with 10% off (rounded to the nearest cent) when `quantity` is 10 or more. Order ids start at 1.

**`OrdersService.find(id)`** returns the order or `undefined`.

**`OrdersController`** (mounted at `/orders`):

| Request | Response |
|---|---|
| `POST /orders` with `{ "sku", "quantity" }` | `201` with the order; `400` for `InvalidQuantityError`, `404` for `UnknownProductError`, `409` for `OutOfStockError` |
| `GET /orders/:id` | `200` with the order; `404` if missing; `400` if `id` is not an integer |

The service must throw the domain errors — not Nest HTTP exceptions — and the controller must do the mapping. Tests call the service directly and replace services with fakes to check both.

## Hints

- Concept: business rules and their failures belong to the service as domain errors; the controller translates those errors into HTTP status codes.
- Approach: inject `CatalogService` and `InventoryService` into `OrdersService`; check every rule before calling `reserve`; in the controller, wrap the service call in `try`/`catch` and map each domain error to an HTTP exception, re-throwing anything else.
- Mechanism: `Number.isInteger(quantity) && quantity >= 1`; `this.inventory.available(sku) < quantity`; `Math.round(price * quantity * 0.9)`; `if (error instanceof OutOfStockError) throw new ConflictException(error.message)`; `@Param('id', ParseIntPipe)` and `NotFoundException` for a missing order.

## On success

Your business rules now hold for every caller, are testable without HTTP, and still produce precise status codes over HTTP.

## Solution notes

`OrdersService` receives both collaborators through its constructor, so the tests can swap `InventoryService` for a fake and see exactly which reservations were made. All checks run before `reserve`, so a rejected order never leaves stock half-reserved — the hidden test checks that a failed notebook order leaves the stock unchanged.

The errors extend `Error`, not `HttpException`, so a CLI command or queue consumer can call `place` and handle failures without knowing about HTTP. The controller's `try`/`catch` is the only place that knows `409` means "out of stock"; it re-throws anything it does not recognise, so genuine bugs surface as `500` instead of being disguised as client errors.

**Trade-offs.** Throwing `NotFoundException` directly from services is common and less code; it is a reasonable choice in an application that only ever speaks HTTP. An exception filter (later in the track) can replace the per-handler `try`/`catch` once several controllers need the same mapping. `find` returns `undefined` rather than throwing, because "not found" is an ordinary answer to a lookup; the controller decides it means `404`.
