---
id: nest-07
title: DTOs and request contracts
minutes: 60
prerequisites: [nest-06]
status: draft
---

## Objectives

- Define request DTOs (data transfer objects) that describe exactly what a client may send, using the types JSON can actually carry.
- Define response DTOs and map entities to them explicitly, so internal fields such as password hashes never leave the service.
- Prevent mass assignment by copying allowed fields instead of spreading or `Object.assign`-ing request bodies into entities.
- Explain why a TypeScript type on `@Body()` is a promise, not a check, and what lesson 8's validation adds.

## Recall before reading

- From TypeScript lesson 6: when does TypeScript reject extra properties, and when does it accept them silently?
- From TypeScript lesson 1: what remains of a type annotation when the program runs?
- From lesson 6: which class should own the rule "a profile update cannot change the user's role"?

## Why this matters

The request body is the most direct way an outsider can put data into your application, and the response body is the most direct way your data leaves it. A DTO makes both explicit. Without DTOs, it is easy to return a database entity with its password hash, to let `Object.assign(user, body)` overwrite a field the client should never control — a *mass assignment* vulnerability — or to trust that `dueDate: Date` in a signature means a date arrived, when JSON can only send a string. Each of these compiles cleanly. A DTO turns "whatever the client sent" into a named, reviewable contract.

## Explanation

### Three shapes, not one

```ts
// The entity: what the application stores. Never sent as-is.
export interface User {
  id: number;
  email: string;
  displayName: string;
  passwordHash: string;
  role: 'member' | 'admin';
  createdAt: Date;
}

// Request DTO: what a client may send to create a user.
export class CreateUserDto {
  email: string;
  displayName: string;
  password: string;
}

// Response DTO: what a client receives.
export class UserResponseDto {
  id: number;
  email: string;
  displayName: string;
  role: 'member' | 'admin';
  createdAt: string;      // ISO 8601 text: what JSON can carry
}
```

DTOs are usually written as **classes**, not interfaces, because classes still exist when the program runs. Lesson 8's `ValidationPipe` uses that runtime class to check the request; an interface would leave nothing to check against.

### Types describe the wire, not your wishes

`@Body() dto: CreateTaskDto` tells TypeScript what to *assume*. Nest passes the parsed JSON object through unchanged. JSON has strings, numbers, booleans, `null`, arrays and objects — no `Date`, no `undefined`, no class instances. A DTO field typed `Date` will hold a **string** at run time, and calling `.getTime()` on it throws a `TypeError`, which Nest turns into a `500`. Type such fields as `string` and convert them deliberately:

```ts
const due = new Date(dto.dueDate);
if (Number.isNaN(due.getTime())) throw new InvalidTaskError('dueDate must be an ISO date');
```

Likewise, nothing stops a client from sending extra properties or the wrong types. Until lesson 8 adds validation, treat every DTO as *claimed* data.

### Map responses explicitly

```ts
export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
```

Listing fields one by one looks repetitive, and that is its strength: a field added to the entity later — a reset token, an internal note — does not leak until someone deliberately adds it here. `const { passwordHash, ...rest } = user; return rest;` is the opposite policy: it removes one field you remembered and sends everything else, including fields added next year.

### Copy allowed fields; never assign the body

```ts
updateProfile(id: number, dto: UpdateProfileDto): User {
  const user = this.find(id);
  Object.assign(user, dto);          // mass assignment: { "role": "admin" } works too
}
```

TypeScript accepts this, because `dto`'s *declared* type has only `displayName` — but the object that arrived may carry `role`, `passwordHash` or `id`. Copy what the operation is allowed to change:

```ts
if (dto.displayName !== undefined) user.displayName = dto.displayName;
```

The same applies to creation: `{ ...dto, id, role: 'member' }` lets the body override nothing only because the trusted fields come *last*; `{ id, role: 'member', ...dto }` lets the body set them. Building the entity field by field avoids depending on the order.

### Where mapping happens

The service works with entities and domain errors (lesson 6). The controller is the HTTP boundary, so it converts DTOs to service arguments on the way in and entities to response DTOs on the way out. Then a service reused by a CLI or a queue consumer is not tied to one wire format.

## Worked example

**Task.** `PATCH /accounts/:id` lets account owners change their nickname and email preferences — nothing else.

```ts
export class UpdateAccountDto {
  nickname?: string;
  marketingEmails?: boolean;
}

@Injectable()
export class AccountsService {
  update(id: number, dto: UpdateAccountDto): Account {
    const account = this.find(id);
    if (dto.nickname !== undefined) account.nickname = dto.nickname.trim();
    if (dto.marketingEmails !== undefined) account.marketingEmails = dto.marketingEmails === true;
    return account;
  }
}

@Patch(':id')
update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAccountDto): AccountResponseDto {
  return toAccountResponse(this.accounts.update(id, dto));
}
```

**Reasoning.**

- The DTO lists the two changeable fields, both optional, because a `PATCH` changes only what it mentions.
- The service copies those two fields and nothing else, so `{ "balance": 1000000 }` in the body has no effect.
- `dto.marketingEmails === true` stores a real boolean even if a client sends `"yes"`: until validation exists, the service does not assume the type is right. Lesson 8 will reject such a request with `400` instead.
- The controller returns a response DTO built by `toAccountResponse`, never the entity.

## Guided practice

1. In the challenge, start with the three DTO types. Which hidden-test contract fails while `UserResponseDto` is just `User`?
2. Write `toUserResponse` field by field. What would you have to remember to change if `User` gained a `resetToken` field and you had used a rest spread instead?
3. Write `updateProfile` and send `{ "role": "admin" }` in a quick experiment. Why does TypeScript not warn you that `Object.assign` would accept it?

## Common mistakes

- **Returning entities from controllers.** Internal fields leak; map to a response DTO.
- **`Object.assign(entity, body)` or `{ ...entity, ...body }`.** Mass assignment; copy allowed fields.
- **DTO fields typed `Date`, `Map` or a class instance.** JSON delivers strings and plain objects; convert explicitly.
- **Trusting the DTO's type.** It is unchecked until a validation pipe (lesson 8) checks it.
- **Removing secret fields with a rest spread.** New fields leak by default; list the fields you send.

## Cross-language connection

The TypeScript track's point that types are erased (lesson 1) is exactly why a Nest DTO class needs a validation pipe to mean anything at run time. Go's `encoding/json` (Go lesson 24) decodes into a struct's declared types and simply ignores unknown fields unless you call `DisallowUnknownFields`, so a Go handler gets some type safety for free but must still copy allowed fields to avoid mass assignment. In Rust, `serde` (Rust lesson 36) deserialises into exact types and fails on type mismatches, but the same separation between request, entity and response types is still a design choice you make.

## Trace before running

### What does `GET /users/1` return after this request?

```ts
// PATCH /users/1 with body { "displayName": "Ada", "role": "admin" }
@Patch(':id')
update(@Param('id', ParseIntPipe) id: number, @Body() dto: { displayName?: string }) {
  const user = this.users.find(id);            // { id: 1, displayName: 'ada', role: 'member', ... }
  Object.assign(user, dto);
  return toUserResponse(user);
}
```

**Answer.** A user with `displayName: "Ada"` **and `role: "admin"`**. The parameter's type mentions only `displayName`, but the object Nest passes is the parsed JSON body with both properties, and `Object.assign` copies every one of them.

### What status does this return for `POST /events` with `{ "startsAt": "2030-05-01T09:00:00Z" }`?

```ts
class CreateEventDto { startsAt: Date }

@Post()
create(@Body() dto: CreateEventDto) {
  return { weekday: dto.startsAt.getDay() };
}
```

**Answer.** `500 Internal Server Error`. `dto.startsAt` is the string `"2030-05-01T09:00:00Z"`, strings have no `getDay` method, and the resulting `TypeError` is unhandled. The code compiles because the type says `Date`.

## Explain-back

- Explain the difference between an entity, a request DTO and a response DTO, and why the response DTO's fields are listed explicitly.
- Explain how mass assignment happens in TypeScript code that type-checks, and how to prevent it.
- Explain why a DTO field should be typed `string` for a date, and where the conversion belongs.

## Review

- immediate: Write a response DTO and a mapping function for an entity with one secret field and one `Date` field.
- 1d: Find the mass-assignment risk in three short update handlers.
- 7d: Explain to a teammate why `@Body() dto: SomeDto` does not validate anything yet.
- 30d: After lesson 8, add validation to the DTOs from this lesson and compare what each layer protects.
