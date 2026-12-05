---
id: nest-08
title: Pipes and validation
minutes: 65
prerequisites: [nest-07]
status: draft
---

## Objectives

- Explain where pipes run in the request lifecycle and what their return value and exceptions do.
- Validate request bodies and query objects with `ValidationPipe` and `class-validator` decorators on DTO classes.
- Configure `whitelist`, `forbidNonWhitelisted` and `transform`, and predict their effect on unknown, undecorated and string-typed properties.
- Register validation from a module with `APP_PIPE` so that it also applies in tests.
- Write a custom pipe that validates and normalises a route parameter.

## Recall before reading

- From lesson 5: what do `ParseIntPipe` and `DefaultValuePipe` do, and when do they run?
- From lesson 7: why does `@Body() dto: CreateTaskDto` not check anything at run time?
- From lesson 2: in what order does Nest run middleware, guards, pipes and the handler?

## Why this matters

Lesson 7 made DTOs explicit, but a TypeScript type is erased before the program runs. Validation is what gives the DTO force: it rejects a request before your code sees it, with a `400` that tells the client exactly what was wrong. It is also a security boundary — unknown properties are where mass-assignment attacks begin, and unchecked strings are where type confusion begins. Nest's `ValidationPipe` does all of this from decorators, which makes it easy to set up and easy to set up wrongly: registered where it never runs, stripping fields you meant to keep, or rejecting valid query strings because nothing converted them.

## Explanation

### What a pipe is

A pipe is a class with a `transform(value, metadata)` method. Nest calls it for an argument — a body, a query, a parameter — just before the handler runs (after guards). Whatever `transform` **returns** becomes the argument; if it **throws**, the handler never runs and the exception becomes the response. `ParseIntPipe` is a pipe; so is `ValidationPipe`.

```ts
@Injectable()
export class TrimPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    const trimmed = value.trim();
    if (trimmed === '') throw new BadRequestException('value must not be blank');
    return trimmed;
  }
}

@Get(':name')
find(@Param('name', TrimPipe) name: string) { /* name is trimmed and non-blank */ }
```

Pipes can be bound to one parameter (as above), to a handler or controller with `@UsePipes`, or globally.

### Validation with decorators

```ts
import { IsEmail, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateMemberDto {
  @IsString() @MaxLength(80)
  name: string;

  @IsEmail()
  email: string;

  @IsInt() @Min(13) @Max(120)
  age: number;

  @IsOptional() @IsString()
  bio?: string;
}
```

`ValidationPipe` turns the plain body into an instance of the DTO class (with `class-transformer`) and runs every decorator. Each failure becomes one message, such as *age must not be less than 13*, collected into a `400` response. This needs the DTO to be a **class**: decorators attach metadata to the class, and an interface leaves nothing behind at run time.

### The three options that matter

```ts
new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
```

- `whitelist: true` removes properties that have **no decorators**. An unknown `role` disappears before your code sees it — and so does a real field you forgot to decorate. Declared but undecorated DTO fields count too: with `transform: true` and modern class-field output (TypeScript's default for `ES2022` targets), every declared field exists on the instance, even as `undefined`.
- `forbidNonWhitelisted: true` rejects those properties with `400` (*property role should not exist*) instead of removing them silently.
- `transform: true` passes the DTO **instance** to your handler and lets `class-transformer` convert values. Query strings and route parameters are always text; a DTO property needs `@Type(() => Number)` to be converted before `@IsInt()` checks it. JSON bodies already contain numbers, so body fields usually do not need `@Type`.

### Register it where it runs

```ts
@Module({
  providers: [
    { provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }) },
  ],
})
export class AppModule {}
```

`APP_PIPE` (from `@nestjs/core`) registers a global pipe through dependency injection. The alternative, `app.useGlobalPipes(...)` in `main.ts`, works in production but does not run when tests build the app from `AppModule` — validation then exists only where it is not tested. Listing `ValidationPipe` as an ordinary provider does nothing at all: it is constructed, and never used.

### Validation is not business rules

`@IsISO8601()` checks that a string is a date; it does not check that the date is in the future or that the room is free. Shape and type checks belong in DTOs; rules that depend on time, state or other data belong in services (lesson 6), which throw domain errors.

## Worked example

**Task.** `GET /products?minPrice=&tags=` with an optional minimum price in cents and a comma-separated list of tags.

```ts
export class ProductQuery {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minPrice?: number;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',').map((tag: string) => tag.trim()) : value))
  @IsString({ each: true })
  @ArrayMaxSize(5)
  tags?: string[];
}

@Get()
list(@Query() query: ProductQuery) {
  return this.products.search(query.minPrice ?? 0, query.tags ?? []);
}
```

**Reasoning.**

- Both values arrive as strings, so both are converted before validation: `@Type(() => Number)` for the price, a custom `@Transform` for the list.
- `{ each: true }` applies `@IsString` to every element; `@ArrayMaxSize` limits how much work one request can ask for.
- `?minPrice=-5` or `?minPrice=cheap` is rejected with `400` before `search` runs, so the service can assume a non-negative integer.
- Defaults are applied in the controller, where the HTTP contract lives, so the service receives definite values.

## Guided practice

1. In the challenge, register the `ValidationPipe` with `APP_PIPE` before adding any decorators, and run the tests. Why do valid bookings now fail?
2. Add decorators to `CreateBookingDto` one property at a time. Which failing case does each decorator fix?
3. Write `ParseBookingRefPipe`. What would the handler receive if `transform` forgot to return?

## Common mistakes

- **`ValidationPipe` in `providers` instead of `APP_PIPE`.** It never runs.
- **Global pipes only in `main.ts`.** Tests that build from the module skip them.
- **Forgetting a decorator with `whitelist` on.** The property is stripped, or rejected with `forbidNonWhitelisted`.
- **`@IsInt()` on a query property without `@Type(() => Number)`.** Query values are strings.
- **A custom pipe that validates but does not return.** The handler receives `undefined`.
- **Putting business rules in validation decorators.** Keep state-dependent rules in services.

## Cross-language connection

TypeScript lesson 29 validates untrusted input at a boundary by hand, with type guards (lesson 11); `ValidationPipe` does the same job from declarative metadata, which only works because DTOs are classes. In Go, there is no built-in equivalent: handlers decode JSON into structs (Go lesson 24) and validate fields in code or with a third-party library, and query values are converted with `strconv`. In Rust, `serde` rejects wrong types during deserialisation, so many "is this an integer?" checks happen before your code runs, but range and format rules still need explicit validation.

## Trace before running

### What does the handler receive for `POST /members` with `{ "name": "Ada", "role": "admin" }`?

```ts
class CreateMemberDto {
  @IsString() name: string;
  role?: string;
}
// APP_PIPE: new ValidationPipe({ whitelist: true, transform: true })
@Post() create(@Body() dto: CreateMemberDto) { return dto; }
```

**Answer.** A `CreateMemberDto` instance with only `name: "Ada"`. `role` has no decorators, so `whitelist` removes it. The response is `201` with `{ "name": "Ada" }`. With `forbidNonWhitelisted: true` as well, the request would instead be rejected with `400` *property role should not exist*.

### What status does `GET /items?page=2` return?

```ts
class PageQuery {
  @IsOptional() @IsInt() @Min(1) page?: number;
}
// APP_PIPE: new ValidationPipe({ transform: true })
@Get() list(@Query() query: PageQuery) { return { page: query.page }; }
```

**Answer.** `400`, with *page must be an integer number*. The query value is the string `"2"`, and without `@Type(() => Number)` (or `enableImplicitConversion`) nothing converts it before `@IsInt()` runs.

## Explain-back

- Explain what a pipe's return value and thrown exceptions do, and why a custom pipe must return the value.
- Explain the difference between `whitelist` and `forbidNonWhitelisted`, and one bug each can cause if you forget a decorator.
- Explain why `APP_PIPE` is better than `useGlobalPipes` in `main.ts` for code that is tested through the module.

## Review

- immediate: Write a DTO with five validated fields and predict the `400` messages for one invalid request.
- 1d: Write a custom pipe that normalises and validates a route parameter.
- 7d: Explain to a teammate why a query DTO needs `@Type(() => Number)` but a body DTO usually does not.
- 30d: Audit a real Nest app: where is validation registered, and do its tests exercise it?
