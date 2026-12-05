---
title: Validated bookings
kind: challenge
---

`BookingsService` and the routes are written. Make the API reject bad input before it reaches the service:

- **`CreateBookingDto`** — `name`: a non-empty string of at most 80 characters; `email`: an email address; `guests`: an integer from 1 to 8 (a JSON number — the string `"2"` is rejected); `date`: a strict ISO 8601 date; `notes`: optional, a string of at most 200 characters.
- **Validation for every route** — enable a `ValidationPipe` **from the module** (tests build the app from `AppModule`, so `main.ts` code would not run). Unknown properties in a body must be rejected with `400`, and query parameters must be converted to their declared types.
- **`ListBookingsQuery`** — `minGuests` (optional, integer ≥ 1) and `limit` (optional, integer 1–50). The service must receive numbers; the controller applies defaults of 1 and 10.
- **`ParseBookingRefPipe`** — a custom pipe for `GET /bookings/:ref` that trims and upper-cases the reference and throws `BadRequestException` unless it matches `BK-` followed by four digits.

Every rejected request must be a `400` whose message names the offending property.

## Hints

- Concept: a pipe runs before the handler and either returns the (possibly converted) value or throws; `ValidationPipe` uses the DTO class's decorators to check a body or query object.
- Approach: decorate each DTO property; register `ValidationPipe` as the `APP_PIPE` provider with `whitelist`, `forbidNonWhitelisted` and `transform`; add `@Type(() => Number)` to query fields, which arrive as text; write the custom pipe's `transform` last.
- Mechanism: `@IsInt() @Min(1) @Max(8) guests: number;`, `@IsISO8601({ strict: true })`, `@IsOptional() @IsString() @MaxLength(200) notes?: string;`; `{ provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }) }`; in the pipe, `const ref = value.trim().toUpperCase(); if (!/^BK-\d{4}$/.test(ref)) throw new BadRequestException(...); return ref;`.

## On success

The DTO classes from lesson 7 now mean something at run time: every request is checked against them before your code sees it.

## Solution notes

`APP_PIPE` registers the `ValidationPipe` through dependency injection, so it applies to every route of every app built from this module — including the testing module. `app.useGlobalPipes(...)` in `main.ts` does the same in production but is skipped by tests that build the app from the module, which is a common way for validation to "work locally" and not be tested.

`whitelist: true` strips undecorated properties; `forbidNonWhitelisted: true` turns them into a `400` instead, which is what makes `{ "ref": "BK-9999" }` an error rather than being silently ignored. `transform: true` turns the plain body into a `CreateBookingDto` instance and, with `@Type(() => Number)`, converts query strings to numbers before `@IsInt()` checks them. The body's `guests` is not given `@Type`, so a JSON string `"2"` stays a string and fails `@IsInt()` — the API asks clients for real numbers.

`ParseBookingRefPipe` both validates and normalises, and **returns** the value — a pipe's return value is what the handler receives. **Trade-off:** `@IsISO8601({ strict: true })` checks that the date exists (no 31 February), but not that it is in the future; that is a business rule for the service (lesson 6).
