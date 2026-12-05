---
title: The bootstrap that ignores its configuration
kind: debug
---

`createApp(env)` should build a ready-to-test application where:

- routes live under `env.API_PREFIX` (default `api`);
- `GET /<prefix>/health` returns `{ "status": "ok", "port": <PORT>, "metricsPort": <PORT + 1> }`, with `PORT` defaulting to 3000.

The file does not compile, and once it does, the tests show the application ignoring the configuration it is given. There are **three** defects, all in how configuration flows from `env` to the running app. For each, write down *when* the faulty line runs relative to `NestFactory.create` and `app.init()`.

## Hints

- Concept: environment values are strings, configuration must come from the `env` the caller passes, and global settings must be applied before routes are registered.
- Approach: follow the value of `PORT` from `env` to the response, then follow the prefix from `env` to the registered route.
- Mechanism: `env.PORT ?? '3000'` is a `string`; `'8080' + 1` would be `'80801'`. `createApp` reads `process.env` where it should read its `env` parameter. `setGlobalPrefix` after `await app.init()` has no effect on routes that are already registered.

## On success

You traced configuration from its source to the running application and found where each value was lost or mis-typed.

## Solution notes

1. **String arithmetic.** `env.PORT ?? '3000'` is a `string`, so `http` and `http + 1` were strings where `Ports` requires numbers — the compiler refused, and rightly: in plain JavaScript the metrics port would be `"80801"`. Converting once with `Number(...)` fixes both (production code should also validate the result, as in the challenge).
2. **Wrong source.** `ports(process.env)` ignored the `env` argument, so tests (and any caller passing explicit configuration) got the process environment instead. Configuration functions should take their input as a parameter.
3. **Prefix after `init()`.** Routes were registered without a prefix during `app.init()`, so `/v1/health` returned 404 and `/health` answered. Applying `setGlobalPrefix` before `init()` fixes it.

Defects 2 and 3 do not throw — the application starts and answers. Only tests that pass non-default configuration expose them, which is why bootstrap code deserves tests of its own.
