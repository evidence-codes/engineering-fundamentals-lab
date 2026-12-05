---
title: Users and notifications with real boundaries
kind: challenge
---

The classes are written; the **module metadata** is not. Complete `NotificationsModule`, `UsersModule` and `AppModule` so that:

- `POST /users` with `{ "name": "Ada" }` returns **201** `{ "id": "u1", "name": "Ada" }` (ids count up: `u1`, `u2`, …), and `GET /users` lists registered users.
- Registering a user sends a notification `{ userId: "u1", message: "Welcome, Ada" }` through `NotificationsService`.
- `UsersModule` exposes **only** `UsersService` to other modules; `UserRepository` stays private.
- `NotificationsModule` can be imported by any feature, and every importer shares **one** `NotificationsService` instance.
- `AppModule` imports the features it serves.

Do not change the classes, and do not list a provider in more than one module.

## Hints

- Concept: a provider is visible only inside its own module unless that module exports it and the consumer imports the module; each module's providers are singletons shared by all importers.
- Approach: decide, for each class, which single module owns it. Then work out which modules need to import which, and export only what another module injects.
- Mechanism: `@Module({ providers: [...], exports: [...] })` for notifications; `@Module({ imports: [NotificationsModule], controllers: [...], providers: [...], exports: [UsersService] })` for users; `AppModule` imports both features.

## On success

Your features now depend on each other's public APIs only, and shared state lives in exactly one place.

## Solution notes

`NotificationsModule` owns and exports `NotificationsService`, so any module that imports it receives the single instance — the hidden test with a second importing module checks that both see the same object. `UsersModule` owns `UsersService`, `UserRepository` and `UsersController`, imports `NotificationsModule` because `UsersService` injects `NotificationsService`, and exports only `UsersService`.

The encapsulation test boots a consumer that asks for `UserRepository` and expects boot to fail: if the repository were exported, other features could bypass `UsersService` and couple themselves to its storage. `AppModule` imports both features; it does not need `NotificationsModule` to serve the routes, but importing it states that the application uses notifications — either choice works, because imports are cheap and instances are shared.

**Trade-offs.** Exporting `NotificationsModule` from `UsersModule` (a re-export) would let `UsersModule`'s importers inject notifications without importing them directly. It saves an import line at the cost of hiding a dependency, so most teams prefer explicit imports.
