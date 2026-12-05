---
id: nest-01
title: NestJS architecture and request lifecycle
minutes: 55
prerequisites: []
---

## Objectives

- Describe the three building blocks of a Nest application — modules, controllers and providers — and the responsibility of each.
- Explain how Nest's dependency-injection container builds an object graph from module metadata and constructor parameter types.
- List the stages of the request lifecycle (middleware, guards, interceptors, pipes, handler, exception filters) in order and say what each stage is for.
- Boot a Nest application in a test with `@nestjs/testing` and exercise a route over HTTP.

## Why this matters

NestJS is a framework of conventions layered over an HTTP library (Express by default). Most bugs engineers hit in Nest are not HTTP bugs — they are *wiring* bugs: a provider not registered in a module, a dependency injected into the wrong scope, a guard that runs after the code it was meant to protect. Understanding how Nest assembles an application and in which order it processes a request turns those errors from mysteries into predictable, debuggable behaviour.

## Explanation

### Three building blocks

- **Modules** (`@Module`) describe a unit of the application: which controllers it exposes, which providers it owns, which other modules it imports and which providers it exports. Every application has a root module.
- **Controllers** (`@Controller('orders')`) map HTTP routes to methods. A controller should translate HTTP into a method call and back — parse input, call a service, shape the response — and nothing more.
- **Providers** (`@Injectable()`) are classes Nest can construct and inject: services, repositories, clients, factories. Business logic lives here so it can be tested without HTTP.

### How dependency injection works

When the application boots, Nest reads every module's metadata. For each controller and provider it looks at the **constructor parameter types**, which TypeScript records at compile time when `emitDecoratorMetadata` is enabled. It then resolves those types to registered providers, constructs them (singletons by default) and passes them in.

```ts
@Injectable()
export class ClockService {
  now(): Date { return new Date(); }
}

@Controller('time')
export class TimeController {
  constructor(private readonly clock: ClockService) {}

  @Get()
  current() { return { iso: this.clock.now().toISOString() }; }
}

@Module({ controllers: [TimeController], providers: [ClockService] })
export class AppModule {}
```

If `ClockService` were missing from `providers`, boot would fail with *"Nest can't resolve dependencies of the TimeController (?). Please make sure that the argument ClockService at index [0] is available in the AppModule context."* The `?` marks the parameter position Nest could not satisfy. That message is the most common Nest error you will ever see — learn to read it.

### The request lifecycle

For each incoming request Nest runs, in order:

1. **Middleware** — Express-style functions; good for logging, request IDs, raw body handling.
2. **Guards** — decide whether the request may proceed (authentication, authorization). Returning `false` produces `403 Forbidden`.
3. **Interceptors (before)** — wrap the handler: timing, caching, transforming the result.
4. **Pipes** — validate and transform handler arguments (e.g. `ParseIntPipe`, `ValidationPipe`).
5. **Route handler** — your controller method.
6. **Interceptors (after)** — map the returned value or stream.
7. **Exception filters** — turn thrown exceptions into HTTP responses. `throw new NotFoundException()` becomes a `404` with a JSON body.

Each stage has a single job. Putting authorization in a pipe or validation in a guard works until it does not; the order above is what makes the boundaries reliable.

### Returning values

A handler can return a plain object (serialised as JSON with status `200`, or `201` for `@Post`), a promise of one, or throw an `HttpException` subclass. You rarely touch the Express response object directly; doing so opts out of interceptors and filters.

## Worked example

**Task.** Expose `GET /greetings/:name` that returns `{ "message": "Hello, Ada" }`, with the formatting logic in a provider.

```ts
@Injectable()
export class GreetingService {
  greet(name: string): string { return `Hello, ${name}`; }
}

@Controller('greetings')
export class GreetingController {
  constructor(private readonly greetings: GreetingService) {}

  @Get(':name')
  greet(@Param('name') name: string) {
    return { message: this.greetings.greet(name) };
  }
}

@Module({ controllers: [GreetingController], providers: [GreetingService] })
export class AppModule {}
```

Testing it end to end:

```ts
const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
const app = moduleRef.createNestApplication({ logger: false });
await app.init();
await request(app.getHttpServer()).get('/greetings/Ada').expect(200, { message: 'Hello, Ada' });
await app.close();
```

**Reasoning.** The controller owns the route and the parameter extraction; the service owns the rule. Because the rule is in a provider, a unit test can call `new GreetingService().greet('Ada')` without starting HTTP. The module is the single place that says "these classes belong together", which is why forgetting to list a class there is a boot-time error rather than a runtime one.

## Guided practice

1. Read the challenge starter. Draw the object graph: which class depends on which? Which module must list each class?
2. Implement the service method first and call it from the controller. Run the tests and confirm the route returns the expected JSON.
3. Remove the service from the module's `providers` and run again. Read the resolution error: identify the controller, the parameter index and the missing token. Restore it.

## Common mistakes

- **Forgetting `@Injectable()` or the `providers` entry.** Nest cannot construct what it was never told about.
- **Business logic in controllers.** It works, but you lose the ability to test rules without HTTP and to reuse them from jobs or other controllers.
- **Using `import type` for an injected class.** Type-only imports are erased, so no runtime value exists for Nest to inject.
- **Expecting a guard to see transformed input.** Pipes run after guards; a guard sees the raw request.
- **Manually writing to the Express response.** It bypasses interceptors and exception filters.

## Trace before running

### In what order do these log lines appear for `GET /orders/7`?

```ts
// main.ts: app.use(logMiddleware) logs "middleware"
// AuthGuard.canActivate logs "guard"
// TimingInterceptor logs "interceptor:before" and, after the handler, "interceptor:after"
// ParseIntPipe on :id is wrapped to log "pipe"
// OrdersController.findOne logs "handler"
```

**Answer.** `middleware`, `guard`, `interceptor:before`, `pipe`, `handler`, `interceptor:after`. Middleware runs before Nest's routing machinery; guards decide access before any argument processing; interceptors wrap everything from pipes to the handler; pipes transform arguments immediately before the handler is called.

### The application below fails to boot. What exactly does the error say is missing, and where?

```ts
@Injectable() class PriceService { price() { return 10; } }

@Controller('cart')
class CartController {
  constructor(private readonly prices: PriceService) {}
  @Get() total() { return { total: this.prices.price() }; }
}

@Module({ controllers: [CartController] })
class AppModule {}
```

**Answer.** Nest reports that it cannot resolve the dependencies of `CartController (?)`: the argument `PriceService` at index `[0]` is not available in the `AppModule` context. `PriceService` is decorated but not listed in the module's `providers`, so the container has no recipe for it. Adding `providers: [PriceService]` fixes it.

## Explain-back

- Explain the difference between a module, a controller and a provider as if onboarding a new engineer to a Nest codebase.
- Walk through how Nest decides what to pass into a controller's constructor. What role does `emitDecoratorMetadata` play?
- Describe the request lifecycle in order and give one concrete responsibility for each stage.

## Review

- immediate: From memory, write a module with one controller and one provider, and the test code that boots it and calls a route.
- 1d: Write down the "can't resolve dependencies" error format and explain each part of it.
- 7d: For authentication, validation, response timing and error formatting, name the lifecycle stage that should own each and explain why.
