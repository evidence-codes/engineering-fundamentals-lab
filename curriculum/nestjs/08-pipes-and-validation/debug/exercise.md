---
title: Validation that never ran
kind: debug
---

An articles API with validation "already set up":

- `POST /articles` — `title`: a non-empty string of at most 100 characters; `summary`: optional, a string of at most 300 characters. Unknown properties are rejected.
- `GET /articles?limit=` — `limit` is optional, an integer from 1 to 20 (default 10).
- `GET /articles/:slug` — the slug must be lower-case words separated by hyphens (`400` otherwise); `404` if no article has it.

The code does not compile. Once it does, invalid bodies are accepted. Once *that* is fixed (with the options the description requires), every article is rejected with *property summary should not exist* — even when the client sends no summary — and `?limit=2` is rejected. Work through it in that order: each fix reveals the next problem.

## Hints

- Concept: a pipe's return value is what the handler receives; `ValidationPipe` only runs when registered as a pipe; with `whitelist`, properties without decorators are removed; query values are strings until something converts them.
- Approach: read the compiler message on the pipe. Then check how `ValidationPipe` is registered — is it a pipe, or just a provider? Then, for each remaining symptom, ask what the validation pipe knows about the property involved.
- Mechanism: `return value;` at the end of `transform`; `{ provide: APP_PIPE, useValue: new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }) }`; `@IsOptional() @IsString() @MaxLength(300)` on `summary`; `@Type(() => Number)` on `limit`.

## On success

You traced four ways that validation can appear to be configured while protecting nothing — or protecting too much.

## Solution notes

1. **TS2355 *A function whose declared type is neither 'undefined', 'void', nor 'any' must return a value*** in `ParseSlugPipe.transform`. A pipe must return the value the handler receives; without the `return`, a valid slug would have become `undefined` and every lookup would have been a `404`. The explicit return type `: string` is what let the compiler catch it.
2. **`ValidationPipe` in `providers`** made it an injectable class that nothing used. Registering it under the `APP_PIPE` token makes Nest apply it to every route, including in tests that build the app from `AppModule`.
3. **`summary` had no decorators.** The validation pipe only knows about decorated properties: with `whitelist: true` alone it would silently strip a valid summary, and with `forbidNonWhitelisted: true` it rejects it as unknown. Here it was rejected even when the client sent nothing: with `transform: true` the body becomes a `CreateArticleDto` instance, and because the code compiles to modern JavaScript class fields, every declared field — including `summary`, set to `undefined` — exists on the instance. Decorating `summary` (`@IsOptional()` lets `undefined` through) makes it part of the contract.
4. **`limit` arrived as the string `"2"`.** `transform: true` creates a `ListArticlesQuery` instance, but a class property's TypeScript type is erased, so nothing converted the text; `@IsInt()` then rejected it. `@Type(() => Number)` tells class-transformer to convert first. (`enableImplicitConversion` would also work, for every property at once, but makes conversions less visible.)
