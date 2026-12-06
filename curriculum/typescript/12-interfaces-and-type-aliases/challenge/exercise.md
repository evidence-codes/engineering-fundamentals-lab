---
title: Types that say what is allowed
kind: challenge
---

The starter's types compile, but they allow too much. Tighten them until the hidden type contracts hold, then implement the functions.

**Types:**

- `Permission` — only `'read'`, `'write'` or `'delete'`.
- `Entity` — `id` and `createdAt` cannot be reassigned.
- `Admin` — its `permissions` list cannot be changed in place (no `push`).
- `Formatter` — a function `(user: User) => string` that **also** has a read-only `label: string` property.
- `Headers` — an object whose values are strings, with any header names.

**Functions:**

- `displayName(user)` — the display name if it is not blank, otherwise the part of the email before `@`.
- `can(user, permission)` — an admin has exactly the permissions listed; any other user may only `'read'`.
- `makeFormatter(label)` — a `Formatter` that returns `"<label>: <display name>"`.
- `mergeHeaders(...sets)` — one `Headers` with lower-cased names, later sets winning; the inputs are not changed.

## Hints

- Concept: interfaces and type aliases both describe object shapes. Interfaces can `extend` each other and can describe call signatures and index signatures. `readonly` on a property stops reassignment; `readonly T[]` stops `push` and other changes to the array.
- Approach: change the types first and read the contract errors until none are left. Then write the functions. For `can`, narrow `User | Admin` with `in`. For `makeFormatter`, create the function and then attach the label.
- Mechanism: `type Permission = 'read' | 'write' | 'delete'`; `readonly id: string`; `readonly permissions: readonly Permission[]`; `interface Formatter { (user: User): string; readonly label: string }`; `Object.assign(format, { label })`; `[name: string]: string`.

## On success

The types now reject what the domain forbids, and the functions rely on them.

## Solution notes

A literal union makes `'root'` a compile error wherever a `Permission` is expected. `readonly` on `id` and `createdAt` is inherited by every interface that extends `Entity`, so neither a `User` nor an `Admin` can be re-identified. `readonly permissions: readonly Permission[]` does two different jobs. The first `readonly` stops `admin.permissions = …`, and `readonly Permission[]` removes `push`, `splice` and the other mutating methods from the array's type.

`Formatter` uses an interface with a **call signature** plus a property. That describes a function object, which a plain function type cannot do. `Object.assign(format, { label })` returns a value typed as the function intersected with `{ label: string }`, which satisfies the interface. The index signature `[name: string]: string` allows any header name, but only string values.

`can` narrows with `'permissions' in user`: only `Admin` declares that property, so the true branch is an `Admin`. `displayName` uses optional chaining because `displayName` is optional. `mergeHeaders` builds a new object, so the caller's header sets keep their original names.
