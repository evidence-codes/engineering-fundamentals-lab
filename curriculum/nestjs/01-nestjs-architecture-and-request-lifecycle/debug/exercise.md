---
title: The application that will not boot
kind: debug
---

This catalogue application should expose:

- `GET /products` → `[{ "id": 1, "name": "Keyboard" }, { "id": 2, "name": "Mouse" }]`
- `GET /products/count` → `{ "count": 2 }`

Instead, the application fails to start, and even after it starts one route is wrong. Run the tests, read the boot error carefully, and form a hypothesis before you edit. There are **three** separate defects.

## Hints

- The first failure is a dependency-resolution error. It names the class whose constructor could not be satisfied, the parameter index, and the module that was searched.
- Once the app boots, compare the controller's route prefix with the URLs in the specification.
- Look at the type used in the controller's constructor. Is it a value that exists at runtime, or only a type?

## On success

You diagnosed a wiring failure from Nest's own error message and corrected the module metadata — the most common class of Nest bug in real projects.
