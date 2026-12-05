# NestJS 01 — Providers and dependency injection

**IDE exercise:** `nestjs-day-01-ex-01` · Foundation · 45–60 minutes

## Why this matters
NestJS applications are organised around modules, controllers, and providers. A provider is a class whose lifecycle and dependencies can be managed by Nest's dependency-injection container. This keeps business logic testable and prevents controllers from accumulating unrelated responsibilities.

## Outcomes
- Explain the role of a provider.
- Distinguish a controller from a service.
- Describe dependency injection.
- Implement a small provider method.

## Recall before reading
1. What should an HTTP controller be responsible for?
2. Where should reusable business logic live?
3. What problem does dependency injection solve?

## 1. A provider encapsulates behaviour
```ts
export class HealthService {
  getStatus(): string {
    return 'ready';
  }
}
```
The class is ordinary TypeScript. Nest manages it when it is registered as a provider.

## 2. Registering a provider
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
A controller can receive it through constructor injection:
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
The controller handles the HTTP boundary; the provider owns reusable behaviour.

## 3. Dependency injection
Instead of constructing its own service with `new HealthService()`, a controller declares what it needs and Nest supplies the registered dependency. Tests can substitute providers with controlled implementations.

The browser exercise tests the provider class in isolation. It teaches the TypeScript behaviour first; it is not a full Nest application bootstrap.

## Trace before running
If `getStatus()` returns `'ready'`, what does the controller return from `check()`? Does the controller need to know how the service determines its status?

## Guided practice
Add `getVersion(): string` to a service and return `'1.0.0'`. Explain why returning a value is easier to test than writing to the console.

## Independent browser IDE exercise
Open **NestJS → Understand a provider** (`nestjs-day-01-ex-01`). Add a public `getStatus(): string` method to `HealthService` that returns exactly `'ready'`. Keep it independent of HTTP request state.

## Debugging challenge
A controller contains a database query, business rules, formatting, and response mapping in one method. Explain two reasons this is difficult to test or maintain. Identify which responsibility belongs in a provider.

## Retrieval challenge
Write a small service with a method returning a boolean. Explain how a controller receives it through constructor injection.

## Explain-back
Explain the relationship between a module, provider, and controller. Describe what the dependency-injection container does and why it improves testability.

## Completion check
- [ ] Can explain what a provider is.
- [ ] Can separate controller and service responsibilities.
- [ ] Can implement the IDE exercise independently.
- [ ] Can describe constructor injection in your own words.
