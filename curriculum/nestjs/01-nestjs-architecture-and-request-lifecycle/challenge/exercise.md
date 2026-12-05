---
title: A status endpoint with an injected service
kind: challenge
---

Build a small Nest application in `solution.ts`:

- `StatusService` (an injectable provider) with a method `status(): { status: 'ok'; checks: number }` that returns `{ status: 'ok', checks: n }`, where `n` is how many times `status()` has been called on that service instance (starting at 1 for the first call).
- `StatusController` mounted at `/status` with a `GET` handler that returns the service's result. The controller must receive the service through its **constructor** — do not instantiate it with `new`.
- `AppModule` that registers the controller and the provider.

The hidden tests boot `AppModule` with `@nestjs/testing` and send real HTTP requests to it.

## Hints

- Every class that Nest constructs needs a decorator: `@Injectable()` for the provider, `@Controller('status')` for the controller.
- Constructor injection is written `constructor(private readonly service: StatusService) {}`. Nest reads the parameter type to decide what to inject.
- Providers are singletons by default, so a counter stored in a field persists across requests. Increment before returning.
- If boot fails, read the "can't resolve dependencies" message: it names the class, the parameter index and the module.

## On success

You wired a module, controller and provider together and verified them over real HTTP — the same structure every Nest feature module uses.
