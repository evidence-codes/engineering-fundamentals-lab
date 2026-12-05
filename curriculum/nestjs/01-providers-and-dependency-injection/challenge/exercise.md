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

- Concept: Nest only constructs and shares classes it knows about; a class that calls `new` on its dependency takes that control away from the container.
- Approach: every class that Nest constructs needs a decorator: `@Injectable()` for the provider, `@Controller('status')` for the controller.
- Mechanism: constructor injection is written `constructor(private readonly service: StatusService) {}`. Nest reads the parameter type to decide what to inject.
- Providers are singletons by default, so a counter stored in a field persists across requests. Increment before returning.
- If boot fails, read the "can't resolve dependencies" message: it names the class, the parameter index and the module.

## On success

You wired a module, controller and provider together and verified them over real HTTP — the same structure every Nest feature module uses.

## Solution notes

The service keeps a private counter field and increments it before returning, so the first call returns `checks: 1`. The controller declares `constructor(private readonly statusService: StatusService)`; because `StatusService` is a class with a decorator, the emitted parameter metadata names it and Nest passes the registered singleton. The module lists both, which is what lets the container build the graph.

The fourth hidden test is the important one: `overrideProvider(StatusService).useValue(fake)` changes the response only if the controller received its dependency from the container. A controller that wrote `private service = new StatusService()` would pass the first three tests and fail this one — that is the practical cost of bypassing injection.

**Trade-off.** The counter works because the provider is a singleton. If the service were request-scoped, every request would see `checks: 1`. Shared state in singletons is fine for process-wide counters like this one, but never for per-user data.
