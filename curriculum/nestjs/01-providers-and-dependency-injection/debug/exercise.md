---
title: The application that will not boot
kind: debug
---

This catalogue application should expose:

- `GET /products` → `[{ "id": 1, "name": "Keyboard" }, { "id": 2, "name": "Mouse" }]`
- `GET /products/count` → `{ "count": 2 }`

Instead, the application fails to start, and even after it starts one route is wrong. Run the tests, read the boot error carefully, and form a hypothesis before you edit. There are **three** separate defects.

## Hints

- Concept: Nest resolves constructor parameters from runtime values — tokens — and only searches the providers registered in the module.
- The first failure is a dependency-resolution error. It names the class whose constructor could not be satisfied, the parameter index, and the module that was searched.
- Once the app boots, compare the controller's route prefix with the URLs in the specification.
- Look at the type used in the controller's constructor. Is it a value that exists at runtime, or only a type?

## On success

You diagnosed a wiring failure from Nest's own error message and corrected the module metadata — the most common class of Nest bug in real projects.

## Solution notes

1. **Missing provider.** `CatalogueService` was decorated but not listed in `providers`, so the container had no recipe for it. Adding it to `AppModule.providers` fixes the first boot error.
2. **Type alias as a parameter type.** `type Catalogue = CatalogueService` is erased at compile time, so the emitted metadata for the constructor parameter is `Object`, and Nest reports that the argument `Object` at index [0] is unavailable even after the provider is registered. Using the class directly (`catalogue: CatalogueService`) gives Nest a real token. An interface would fail the same way; for interfaces, use an explicit token with `@Inject`.
3. **Wrong route prefix.** `@Controller('product')` served `/product`, not `/products` — a 404 that has nothing to do with injection, which is why it only appears once the app boots.

Fixing these one error at a time matters: the second defect is hidden until the first is fixed, because Nest stops at the first unresolvable dependency.
