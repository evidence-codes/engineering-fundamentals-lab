# NestJS 01 — Providers and dependency injection

**IDE exercise:** `nestjs-day-01-ex-01` · **Level:** Foundation · **Estimated time:** 45–60 minutes

## Why this matters

NestJS applications are organised around modules, controllers, and providers. A provider is a class whose lifecycle and dependencies can be managed by Nest's dependency-injection container. Understanding this boundary helps keep business logic testable and prevents controllers from becoming large collections of unrelated responsibilities.

## Learning outcomes

You can:
- explain the role of a provider;
- distinguish a controller from a service/provider;
- describe dependency injection at a high level;
- implement a small provider method independently.

## Recall before reading

1. What should an HTTP controller be responsible for?
2. Where should reusable business logic live?
3. What problem does dependency injection solve?

## 1. A provider encapsulates behaviour

A service is a common kind of provider. It holds behaviour that other parts of the application can use.

```ts
export class HealthService {
  getStatus(): string {
    return 'ready';
  }
}
```

The class itself is ordinary TypeScript. Nest manages it when it is registered with the `@Injectable()` decorator and provided by a module.

## 2. Registering a provider

A minimal real NestJS service and module look like this:

```ts
import { Injectable, Module } from '@nestjs/common';

@Injectable()
export class HealthService {
  getStatus(): string {
    return 'ready';
  }
}

@Module({
  providers: [HealthService],
  exports: [HealthService],
})
export class HealthModule {}
```

The module declares the provider. Exporting it makes it available to modules that import this module. A controller can receive it through constructor injection:

```ts
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthService) {}

  @Get()
  check() {
    return this.health.getStatus();
  }
}
```

The controller handles the HTTP boundary; the provider owns the reusable operation.

## 3. Dependency injection

Instead of a controller constructing its own service with `new HealthService()`, Nest supplies the registered dependency. This makes dependencies explicit and allows tests to substitute providers with controlled implementations.

The browser exercise intentionally tests the provider class in isolation. It teaches the TypeScript behaviour first; it is not a full Nest application bootstrap.

## Trace it before running

If `getStatus()` returns `'ready'`, what does the controller return from `check()`? Does the controller need to know how the service determines its status?

## Guided practice

Add a method `getVersion(): string` to a service that returns `'1.0.0'`. Explain why returning a value is easier to test than writing directly to the console.

## Independent IDE exercise

Open **NestJS → Understand a provider** in the browser editor. Add `getStatus(): string` to `HealthService`.

Acceptance criteria:
- the class exports correctly;
- the method is public;
- the method returns the exact string `'ready'`;
- the method does not depend on an HTTP request or controller state.

## Debugging challenge

A controller contains a database query, business rules, formatting, and response mapping in one method. Explain two reasons this becomes difficult to test or maintain. Propose which responsibility should move into a provider.

## Retrieval challenge

Without notes, write a small service with a method that returns a boolean. Then explain how a controller could receive that service through constructor injection.

## Explain-back

Explain the relationship between a module, provider, and controller. Describe what Nest's dependency-injection container does and why it improves testability.

## Completion check

- [ ] I can explain what a provider is.
- [ ] I can distinguish controller responsibilities from service responsibilities.
- [ ] I can implement the browser exercise independently.
- [ ] I can describe constructor injection without relying on a memorised definition.
