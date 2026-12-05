---
id: nest-01
title: Providers and dependency injection
minutes: 60
prerequisites: []
status: draft
---

## Objectives

- Explain what an inversion-of-control container does and why Nest constructs your classes instead of you calling `new`.
- Register providers in a module using class, `useValue`, `useFactory` and `useClass` forms, and inject non-class dependencies with string or symbol tokens and `@Inject`.
- Describe how Nest resolves a constructor parameter — through emitted type metadata or an explicit token — and why a type-only import or type alias breaks resolution.
- Read the "can't resolve dependencies" error and replace a provider in a test with `overrideProvider`.

## Recall before reading

- In plain TypeScript, how would you give a `ReportService` a different clock in tests than in production, without changing `ReportService`?
- What is erased when TypeScript compiles to JavaScript? Name two things that exist only at compile time.
- What is a singleton? Where have you seen shared mutable state cause a bug?

## Why this matters

Every Nest feature is built from providers: services, repositories, configuration objects, HTTP clients, loggers. The dependency-injection container decides which instance each class receives, how many instances exist and when they are built. When that wiring is clear, you can swap a real payment client for a fake in one line of a test and reason about shared state. When it is unclear, you meet the framework's most common error at boot time — or worse, two instances of a service that you believed was shared. This lesson comes first in the track because modules, controllers, guards and interceptors are all just providers with extra roles.

## Explanation

### Inversion of control

Without a container, a class builds its own dependencies:

```ts
class ReportService {
  private readonly clock = new SystemClock();   // hard-wired
}
```

That makes `ReportService` impossible to test with a fixed time and impossible to configure from outside. Dependency injection inverts the arrangement: the class *declares* what it needs in its constructor, and something else supplies it.

```ts
class ReportService {
  constructor(private readonly clock: Clock) {}
}
```

Nest's container is that "something else". At boot it reads module metadata, builds a graph of providers and constructs each one exactly when its dependencies are ready.

### How Nest knows what to inject

A constructor parameter is resolved by its **token**. For a class-typed parameter, the token is the class itself, which Nest learns from metadata the TypeScript compiler emits when `emitDecoratorMetadata` is on and the class has a decorator (`@Injectable()`, `@Controller()`):

```ts
@Injectable()
export class ReportService {
  constructor(private readonly clock: SystemClock) {}  // token: SystemClock (a runtime value)
}
```

Emitted metadata can only reference **runtime values**. Interfaces, type aliases and `import type` are erased, so the compiler emits `Object` instead and Nest cannot know what you meant. For anything that is not a concrete class, use an explicit token:

```ts
export const CLOCK = Symbol('CLOCK');
export interface Clock { now(): Date }

@Injectable()
export class ReportService {
  constructor(@Inject(CLOCK) private readonly clock: Clock) {}
}
```

### Four ways to register a provider

```ts
@Module({
  providers: [
    ReportService,                                             // shorthand for { provide: ReportService, useClass: ReportService }
    { provide: CLOCK, useValue: { now: () => new Date() } },  // an existing value
    { provide: 'TAX_RATE', useFactory: (cfg: ConfigService) => cfg.taxRate(), inject: [ConfigService] },
    { provide: Mailer, useClass: process.env.NODE_ENV === 'test' ? FakeMailer : SmtpMailer },
  ],
})
export class AppModule {}
```

- **`useValue`** registers an object you already have — constants, configuration, test fakes.
- **`useFactory`** runs a function to build the value; `inject` lists the tokens whose instances are passed to it. Factories may be `async`, which is how connection pools are created before the app accepts requests.
- **`useClass`** lets one token be satisfied by a chosen implementation.

### Scope and lifetime

Providers are **singletons by default**: one instance per application, shared by every consumer. State stored in a field is therefore shared across requests — useful for caches and counters, and dangerous for per-user data. `@Injectable({ scope: Scope.REQUEST })` creates an instance per request, at a performance cost, and the scope bubbles up to everything that depends on it. Prefer stateless singletons and pass per-request data as arguments.

### Module boundaries

A provider is visible only inside the module that lists it, unless that module `exports` it and another module `imports` the module. Lesson 4 covers this in depth; for now, notice that the error message names *the module that was searched*.

### Reading the resolution error

```
Nest can't resolve dependencies of the ReportService (?). Please make sure that
the argument "CLOCK" at index [0] is available in the AppModule context.
```

It names the class being built, marks the failing parameter with `?`, gives the token Nest looked for (or `Object` when metadata was erased) and the module it searched. Each of those points to a different fix: register the provider, export or import it, or supply an explicit token.

## Worked example

**Task.** A `GreetingService` must greet using a configurable salutation, and the tests must be able to fix the salutation.

```ts
export const SALUTATION = 'SALUTATION';

@Injectable()
export class GreetingService {
  constructor(@Inject(SALUTATION) private readonly salutation: string) {}
  greet(name: string): string { return `${this.salutation}, ${name}`; }
}

@Controller('greetings')
export class GreetingController {
  constructor(private readonly greetings: GreetingService) {}
  @Get(':name') greet(@Param('name') name: string) { return { message: this.greetings.greet(name) }; }
}

@Module({
  controllers: [GreetingController],
  providers: [GreetingService, { provide: SALUTATION, useValue: 'Hello' }],
})
export class AppModule {}
```

A test replaces the value without editing the service:

```ts
const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
  .overrideProvider(SALUTATION).useValue('Hi')
  .compile();
```

**Reasoning.** `string` has no runtime class to use as a token, so the salutation needs an explicit token and `@Inject`. The controller depends on the concrete `GreetingService` class, so emitted metadata is enough there. Because neither class calls `new` on its dependencies, the test can change behaviour purely through the container.

## Guided practice

1. In the guided exercise, register a `useValue` provider and a `useFactory` provider and inject both with explicit tokens. Run the tests.
2. In the challenge, before writing code, draw the object graph: which class depends on which, and which module lists each one.
3. After the challenge passes, remove the service from `providers` and read the error. Identify the class, parameter index, token and module. Restore it.

## Common mistakes

- **Injecting an interface or type alias without a token.** Emitted metadata becomes `Object`, and Nest reports it cannot resolve the dependency.
- **`import type { Service }`.** It looks harmless but erases the runtime value Nest needs.
- **Calling `new` inside a class that Nest manages.** The instance escapes the container: tests cannot override it and it is not shared.
- **Storing per-request data in a singleton field.** One user's data leaks into another user's request.
- **Forgetting `inject` on a factory.** The factory then receives no arguments.

## Cross-language connection

Go and Rust programs usually wire dependencies by hand in `main`: constructors take interfaces (Go) or trait objects and generics (Rust), and `main` passes concrete values in. That is the same *principle* — depend on what you are given — without a container. Nest automates construction through runtime metadata, which TypeScript can emit and Go and Rust do not use for this purpose. Do not conclude that Go or Rust code "needs" a DI framework; explicit wiring is idiomatic there.

## Trace before running

### Which constructor parameters can Nest resolve, given only `providers: [Clock, ReportService]`?

```ts
@Injectable() export class Clock { now() { return new Date(); } }
interface Formatter { format(d: Date): string }

@Injectable()
export class ReportService {
  constructor(
    private readonly clock: Clock,
    private readonly formatter: Formatter,
  ) {}
}
```

**Answer.** Index 0 resolves: `Clock` is a class, so the emitted metadata is the `Clock` constructor, which is registered. Index 1 fails: `Formatter` is an interface, erased at compile time, so the metadata says `Object`. Nest reports `ReportService (Clock, ?)` and says the argument `Object` at index [1] is not available in the module. The fix is a token: `@Inject(FORMATTER)` plus `{ provide: FORMATTER, useValue: ... }`.

### What does the second request return?

```ts
@Injectable() class Counter { n = 0; next() { return ++this.n; } }
@Controller('c') class C { constructor(private readonly c: Counter) {} @Get() get() { return { n: this.c.next() }; } }
@Module({ controllers: [C], providers: [Counter] }) class AppModule {}
```

**Answer.** `{ "n": 2 }`. `Counter` is a singleton, so both requests share the same instance and its field. With `scope: Scope.REQUEST` each request would get a fresh instance and both requests would return `{ "n": 1 }`.

## Explain-back

- Explain inversion of control to someone who has only ever written `new Service()` inside other classes. What becomes possible?
- Describe how Nest decides what to pass for each constructor parameter, and why interfaces and type aliases need explicit tokens.
- When would you use `useValue`, `useFactory` and `useClass`? Give one realistic example of each.

## Review

- immediate: From memory, write a provider that injects a string configuration value by token, and a test that overrides it.
- 1d: Write the "can't resolve dependencies" error for a missing interface token and explain each part.
- 7d: Explain why a singleton service must not store the current user in a field, and what you would do instead.
