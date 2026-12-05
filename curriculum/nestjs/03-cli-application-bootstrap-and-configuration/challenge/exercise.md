---
title: Validated configuration and a testable bootstrap
kind: challenge
---

The module and controller are written. Implement the two bootstrap functions.

**`loadConfig(env)`** parses `Record<string, string | undefined>` into an `AppConfig`:

| Variable | Default | Rule |
|---|---|---|
| `PORT` | `3000` | integer from 1 to 65535 |
| `NODE_ENV` | `development` | one of `development`, `production`, `test` |
| `API_PREFIX` | `api` | non-empty after trimming; stored trimmed |

If any variable is invalid, throw a single `Error` whose message names **every** invalid variable (for example both `PORT` and `NODE_ENV`).

**`createApp(env)`** loads the configuration (throwing before creating anything if it is invalid), creates the application with `NestFactory.create(AppModule.forRoot(config), { logger: false })`, applies the global prefix, initialises it, and returns it **without listening**. `GET /<prefix>/info` must then return `{ env, prefix }`.

## Hints

- Concept: configuration is parsed and validated once, at the boundary, and everything else receives typed values through the container.
- Approach: in `loadConfig`, compute each value, push a message for each problem into an array, and throw once at the end. In `createApp`, the order is: load, create, configure, `init()`.
- Mechanism: `Number(env.PORT ?? '3000')` then `Number.isInteger(...)`; a `const ENVIRONMENTS = ['development', 'production', 'test'] as const` with `includes` checks the environment. `app.setGlobalPrefix(prefix)` must run before `await app.init()`.
- If `/info` without the prefix responds but `/v2/info` does not, the prefix was applied after the routes were registered.

## On success

Your tests now boot the exact configuration production uses — and a bad deployment reports every configuration mistake at once.

## Solution notes

`loadConfig` treats the environment as untrusted input: every value is a `string | undefined`, each rule is checked, and problems are collected so the thrown message lists them all. Narrowing `NODE_ENV` uses a type guard over an `as const` array, so the returned `env` has the literal union type and the controller cannot receive an unexpected environment name.

`createApp` calls `loadConfig` first, so invalid configuration fails before any module is constructed — no half-started application with open database connections. `setGlobalPrefix` runs before `init()`, because routes are registered with the HTTP adapter during initialisation. Returning the initialised (but not listening) app lets tests use `app.getHttpServer()` and lets `main.ts` choose the port.

**Trade-offs.** `@nestjs/config` with a validation schema (Joi or class-validator) is the production choice in larger services; this exercise shows the mechanism underneath it. Boolean variables deserve the same care: accept only explicit values such as `'true'`/`'false'`, because any non-empty string is truthy.
