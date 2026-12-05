---
id: nest-04
title: Modules and feature boundaries
minutes: 60
prerequisites: [nest-03]
status: draft
---

## Objectives

- Organise an application into feature modules and explain what `providers`, `controllers`, `imports` and `exports` each control.
- Apply the visibility rule: a provider is private to its module unless the module exports it and the consumer imports that module.
- Explain why modules are singletons, and why registering the same provider in two modules creates two instances with separate state.
- Decide what a module should export, and recognise the costs of `@Global()` modules and circular imports.

## Recall before reading

- From lesson 1: what does the "can't resolve dependencies" error name, and what are the usual fixes?
- From lesson 1: providers are singletons by default. Singletons *of what scope* — the application, or something smaller?
- In a codebase you know, which parts depend on each other? Could you draw the dependency arrows without cycles?

## Why this matters

A module is Nest's unit of encapsulation. Its `exports` list is a public API; everything else is an implementation detail other features cannot reach. Used deliberately, modules keep a growing codebase understandable: the billing feature depends on what the users module *chooses* to offer, not on its repositories and helpers. Used carelessly — exporting everything, marking modules global, or "fixing" a resolution error by registering someone else's provider locally — they produce hidden coupling and, worse, duplicate instances whose state silently diverges. That last bug passes code review because the application boots.

## Explanation

### Module metadata

```ts
@Module({
  imports: [NotificationsModule],      // modules whose EXPORTED providers we use
  controllers: [UsersController],      // HTTP entry points owned by this module
  providers: [UsersService, UserRepository],  // what this module can construct
  exports: [UsersService],             // the subset other modules may inject
})
export class UsersModule {}
```

### The visibility rule

When Nest resolves a constructor parameter for a class in module **M**, it searches:

1. the providers registered in **M**;
2. the providers **exported** by modules that **M imports**.

Nothing else. In particular, importing a module does not give access to its non-exported providers, and imports are not transitive: if `UsersModule` imports `NotificationsModule`, a module that imports `UsersModule` does not see `NotificationsService` — unless `UsersModule` re-exports `NotificationsModule` by listing it in `exports`.

### Modules are singletons

Each module class is instantiated once per application, and so are its providers. If two feature modules import `NotificationsModule`, they share **one** `NotificationsService` instance. That is what makes a shared in-memory cache, a connection pool or a rate limiter work across features.

The corollary is the classic bug: listing `NotificationsService` in a second module's `providers` (often to silence a resolution error) creates a **second instance** owned by that module. Both work, the app boots, and their state diverges.

### Choosing exports

Export what other features need to *call*, not what they could *reach*:

- Export services that form the feature's API (`UsersService`).
- Keep repositories, mappers and internal helpers private, so the feature can change its storage without touching consumers.
- A feature that needs another's data asks its service, never its repository.

### Global modules and cycles

`@Global()` makes a module's exports available everywhere without importing it. It is appropriate for true infrastructure (configuration, logging), but it hides dependencies: you can no longer see from a module's metadata what it relies on. Circular imports (A imports B imports A) require `forwardRef(() => B)` and usually signal that a shared concept should move into a third module both can import.

### Testing a module boundary

Because modules declare their dependencies, you can test one in isolation: `Test.createTestingModule({ imports: [UsersModule] })` boots the users feature with its real dependencies, and `overrideProvider` replaces the ones you want to fake.

## Worked example

**Task.** A `ReportsModule` needs user names. `UsersModule` owns users and stores them through a `UserRepository`.

```ts
@Injectable() export class UserRepository { private names = new Map([['u1', 'Ada']]); find(id: string) { return this.names.get(id); } }
@Injectable() export class UsersService {
  constructor(private readonly repo: UserRepository) {}
  displayName(id: string): string { return this.repo.find(id) ?? 'unknown'; }
}
@Module({ providers: [UsersService, UserRepository], exports: [UsersService] })
export class UsersModule {}

@Injectable() export class ReportsService {
  constructor(private readonly users: UsersService) {}
  title(id: string) { return `Report for ${this.users.displayName(id)}`; }
}
@Module({ imports: [UsersModule], providers: [ReportsService] })
export class ReportsModule {}
```

**Reasoning.**

- `ReportsService` depends on `UsersService`, which `UsersModule` exports and `ReportsModule` imports: resolution succeeds.
- `UserRepository` is not exported. If `ReportsService` asked for it, boot would fail — by design. Reports cannot couple themselves to how users are stored.
- If someone "fixed" a resolution error by adding `UsersService` to `ReportsModule.providers`, Nest would also need `UserRepository` there, and the two features would end up with separate repositories. The error was the boundary doing its job.

## Guided practice

1. Before writing code for the challenge, draw three boxes (Notifications, Users, App) and the arrows for `imports` and `exports`.
2. Fill in `NotificationsModule` and run the tests: the standalone test passes first.
3. Fill in `UsersModule` and read which boundary tests pass. Then temporarily export `UserRepository` and watch the encapsulation test fail; remove it again.

## Common mistakes

- **Registering another module's provider locally.** It creates a second instance with its own state.
- **Exporting everything.** Consumers start depending on internals, and the boundary stops protecting you.
- **Expecting transitive imports.** A module sees only the exports of modules it imports directly (or re-exports).
- **`@Global()` for convenience.** It hides dependencies and makes modules harder to test in isolation.
- **Importing a module to use a provider it never exported.** Read the error: it names the module that was searched.

## Cross-language connection

Go packages draw the same kind of boundary with capitalisation: exported identifiers are the API, lower-case ones are private (Go lesson 2). Rust modules use `pub` (Rust lesson 24). Nest's twist is that visibility is enforced by the DI container at boot time, not by the compiler — which is why a boundary violation shows up as a resolution error when the application starts, not as a type error.

## Trace before running

### Does this application boot? If not, what does Nest report?

```ts
@Injectable() class Mailer {}
@Module({ providers: [Mailer] }) class MailModule {}

@Injectable() class SignupService { constructor(private readonly mailer: Mailer) {} }
@Module({ imports: [MailModule], providers: [SignupService] }) class SignupModule {}

@Module({ imports: [SignupModule] }) class AppModule {}
```

**Answer.** It does not boot. Nest reports that it can't resolve the dependencies of `SignupService (?)`: the argument `Mailer` at index [0] must be available in the `SignupModule` context. `SignupModule` imports `MailModule`, but `MailModule` does not export `Mailer`. Adding `exports: [Mailer]` to `MailModule` fixes it.

### How many `Counter` instances exist, and what does the last line print?

```ts
@Injectable() class Counter { n = 0; }
@Module({ providers: [Counter], exports: [Counter] }) class CounterModule {}
@Injectable() class A { constructor(readonly c: Counter) {} }
@Injectable() class B { constructor(readonly c: Counter) {} }
@Module({ imports: [CounterModule], providers: [A], exports: [A] }) class AModule {}
@Module({ providers: [B, Counter], exports: [B] }) class BModule {}
// in a test: app.get(A).c.n++; console.log(app.get(B).c.n);
```

**Answer.** Two instances, and it prints `0`. `A` receives the singleton exported by `CounterModule`; `BModule` registers its own `Counter`, so `B` receives a different object. Importing `CounterModule` in `BModule` instead of listing `Counter` in its providers would share one instance.

## Explain-back

- Explain the visibility rule for providers across modules, including why imports are not transitive.
- Explain why registering another module's provider in your module's `providers` is a bug even when the application boots.
- Describe what a feature module should export and what it should keep private, with an example.

## Review

- immediate: Draw the module graph of the challenge from memory, marking every import and export.
- 1d: Write the resolution error for a missing export and explain how it differs from a missing import.
- 7d: Explain to a Go developer how Nest module exports compare with exported identifiers in a Go package.
- 30d: Review a Nest codebase's modules and list providers that are exported but used by no other module.
