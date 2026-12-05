---
title: A users API that keeps its secrets
kind: challenge
---

`User`, `hashPassword` and the service's storage are provided. Complete the contract:

- **`UpdateProfileDto`** — only an optional `displayName`. Setting `role` in an update literal must be a compile error.
- **`UserResponseDto`** — `id`, `email`, `displayName`, `role` and `createdAt` as an ISO 8601 **string**. It must not have a `passwordHash` property (the hidden tests check both contracts with `@ts-expect-error`).
- **`toUserResponse(user)`** — maps an entity to exactly those five fields.
- **`UsersService.create(dto)`** — stores a new user with the next id, `role: 'member'`, `createdAt: new Date()` and `passwordHash: hashPassword(dto.password)`. Fields in the body other than `email`, `displayName` and `password` are ignored.
- **`UsersService.updateProfile(id, dto)`** — changes only `displayName`, whatever else the body contains. Unknown ids throw `UserNotFoundError`.
- **`UsersController`** at `/users`: `POST /users` → `201`; `GET /users/:id` → `200` or `404`; `PATCH /users/:id` → `200` or `404`. Every response body is a `UserResponseDto`, never an entity.

## Hints

- Concept: an entity, a request DTO and a response DTO are three different contracts; the response is built field by field, and an update copies only the fields it allows.
- Approach: write the two DTO classes and `toUserResponse` first; then build the entity in `create` field by field; then make every controller method return `toUserResponse(...)` and map `UserNotFoundError` to `NotFoundException`.
- Mechanism: `createdAt: user.createdAt.toISOString()`; `if (dto.displayName !== undefined) user.displayName = dto.displayName;`; `const user: User = { id: this.nextId++, email: dto.email, displayName: dto.displayName, passwordHash: hashPassword(dto.password), role: 'member', createdAt: new Date() };`.

## On success

Your API accepts only the fields each operation allows and sends only the fields a client should see — and the compiler now guards both contracts.

## Solution notes

`UserResponseDto` is its own class with `createdAt: string`, so it describes what the JSON response really contains, and it has no `passwordHash` property at all — code that tries to read one from a response does not compile. `toUserResponse` lists every field explicitly, so a field added to `User` later is not sent until someone decides it should be.

`create` builds the entity field by field from the DTO, so a body containing `"role": "admin"` or `"id": 1` has no effect. `updateProfile` copies only `displayName`; `Object.assign(user, dto)` would type-check (the declared type has only `displayName`) yet let a client promote themselves — the hidden test sends exactly that.

The controller maps at the boundary, so `UsersService` can keep returning entities to other services. **Trade-off:** `class-transformer`'s `@Exclude()` with `ClassSerializerInterceptor` can strip fields automatically; it is convenient but makes leaks depend on remembering a decorator on every sensitive field, while an explicit mapping fails safe.
