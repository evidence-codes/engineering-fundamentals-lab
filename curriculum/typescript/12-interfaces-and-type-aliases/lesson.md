---
id: ts-12
title: Interfaces and type aliases
minutes: 55
prerequisites: [ts-11]
status: draft
---

## Objectives

- Describe object shapes with `interface` and with `type`, and choose between them for a given job.
- Build types with `extends` and with intersections (`&`), and predict how each handles conflicting properties.
- Use `readonly` properties and `readonly T[]`, index signatures and call signatures, and know what each one does and does not guarantee.
- Explain declaration merging, and why it applies to interfaces and not to type aliases.

## Recall before reading

- From lesson 6: what does an excess-property check reject, and when does it apply?
- From lesson 8: what is the type of a property that two intersected object types declare differently?
- From lesson 5: what does `readonly string[]` remove from an array's type?

## Why this matters

Almost every TypeScript codebase is full of named object types: request bodies, entities, configuration, props. Two keywords create them, and teams argue about which to use. The practical differences are small but real. `extends` reports conflicts where `&` silently produces `never`. Interfaces merge where aliases fail. Only aliases can name unions. More important than the keyword is what a type *claims*. A `readonly` that is only shallow, or an index signature that promises every key exists, lets bugs through while looking strict. This lesson is about writing shapes that say exactly what is true.

## Explanation

### Two ways to name a shape

```ts
interface User {
  id: string;
  email: string;
  displayName?: string;
}

type Point = { x: number; y: number };
```

For a plain object shape, the two are interchangeable: they check the same values the same way. Only a type alias can name things that are not object shapes — unions, tuples, primitives, function types, and the mapped and conditional types of lessons 19–20:

```ts
type Id = string;
type Status = 'active' | 'blocked';
type Pair = [string, number];
type Handler = (event: string) => void;
```

A common team rule: `interface` for object shapes that others extend, `type` for everything else. Either is fine if consistent.

### `extends` versus `&`

```ts
interface Entity { readonly id: string; createdAt: Date }
interface Admin extends Entity { permissions: readonly Permission[] }      // Entity's properties plus permissions

type AdminT = Entity & { permissions: readonly Permission[] };             // the same shape
```

The difference shows when properties conflict:

```ts
interface Order { status: 'pending' | 'paid' }
interface PaidOrder extends Order { status: 'paid' }    // OK: narrows an inherited property
interface Weird extends Order { status: string }        // TS2430: incorrectly extends interface 'Order'

type Broken = Order & { status: 'refunded' };            // no error; status is 'never', so no value fits
```

`extends` checks that the new interface is still a valid instance of its parent and reports the conflict at the declaration. An intersection never reports; the conflicting property becomes `never`, and the error surfaces later, far away, when nothing can be assigned.

### Declaration merging

```ts
interface Config { region: string }
interface Config { retries: number }     // merged: Config has region and retries

type Settings = { region: string };
type Settings = { retries: number };     // TS2300: Duplicate identifier 'Settings'
```

Interfaces with the same name in the same scope merge. Libraries rely on this to let you add properties to their types (for example, adding a `user` property to Express's `Request`). In your own code, merging two interfaces is usually an accident. Aliases cannot merge.

### `readonly` is shallow

```ts
interface Settings {
  readonly retries: number;
  readonly tags: string[];
}

function f(s: Settings) {
  s.retries = 5;          // error: cannot assign to 'retries' because it is a read-only property
  s.tags = [];            // error
  s.tags.push('beta');    // allowed: the array itself is mutable
}
```

`readonly` protects the property binding. To protect an array's contents, also make the array type `readonly string[]`. Neither has any effect at runtime (use `Object.freeze` for that).

### Index signatures

```ts
interface Counts { [word: string]: number }
const counts: Counts = {};
counts.missing + 1;   // compiles, and is NaN at runtime: counts.missing is undefined
```

An index signature says "any string key maps to a `number`", and the compiler takes that literally, even for keys that were never set. The compiler option `noUncheckedIndexedAccess` makes such reads `number | undefined`. Otherwise, use `?? 0`, or a `Map`, whose `get` returns `V | undefined`.

### Call signatures

```ts
interface Formatter {
  (value: number): string;    // callable
  readonly unit: string;      // and has a property
}

const kb: Formatter = Object.assign((v: number) => `${(v / 1024).toFixed(1)} KB`, { unit: 'KB' });
```

An interface can describe a function that also carries properties. A plain function type such as `(value: number) => string` cannot.

## Worked example

**Task.** Type the events of an audit log so that every event has an id and timestamp that cannot change, specific events add their own data, and a handler table covers each event type.

```ts
interface AuditBase {
  readonly id: string;
  readonly at: Date;
}

interface LoginEvent extends AuditBase { type: 'login'; userId: string }
interface ExportEvent extends AuditBase { type: 'export'; userId: string; rows: number }

type AuditEvent = LoginEvent | ExportEvent;

type AuditHandlers = {
  [K in AuditEvent['type']]: (event: Extract<AuditEvent, { type: K }>) => string;
};
```

**Reasoning.**

- The shared fields live in one interface, and `extends` gives each event a checked relationship with it. Changing `id` to a number in `AuditBase` changes every event.
- The union of events is a type alias, because an interface cannot be a union.
- The handler table (a mapped type, previewing lesson 19) is also an alias. It requires one handler per event type, each receiving the matching event.

## Guided practice

1. In the challenge, make `Entity`'s fields `readonly` and check which contract errors disappear.
2. Write `Formatter` as an interface with a call signature. Why can a `type Formatter = (user: User) => string` not satisfy `format.label`?
3. Make the permission list both a read-only property and a read-only array. Which contract does each `readonly` satisfy?

## Common mistakes

- **Widening an inherited property** in an extending interface (TS2430).
- **Intersecting conflicting types** and getting `never` with no error at the declaration.
- **Redeclaring a type alias** to add properties (TS2300); or accidentally merging two interfaces with the same name.
- **Trusting shallow `readonly`** to protect arrays or nested objects.
- **Trusting index signatures** to mean every key exists.
- **Arguing about `interface` versus `type`** instead of about what the type claims.

## Cross-language connection

Go's struct types are nominal and closed: a struct has exactly its declared fields, and embedding (Go lesson 18) is the closest thing to `extends`. Go interfaces describe method sets, not data, so they correspond to TypeScript call and method signatures more than to object shapes. Rust structs are also nominal; there is no inheritance of fields at all, and "extending" is done by composition (a field holding the base struct) or by traits for shared behaviour. TypeScript's object types are **structural**: any value with the right properties matches, whatever it is called (lesson 14). That is why the names `interface` and `type` matter so little, and what they claim matters so much.

## Trace before running

### Which lines are errors?

```ts
interface Animal { name: string; legs: number }
interface Bird extends Animal { legs: 2; wings: number }
interface Fish extends Animal { legs: string }
type Snake = Animal & { legs: 0 };
const s: Snake = { name: 'ka', legs: 0 };
type Odd = Animal & { name: number };
```

**Answer.** Only `interface Fish`: TS2430, because `string` is not assignable to `number`. `Bird` narrows `legs` to the literal `2`, which is allowed. `Snake` is a valid intersection (`number & 0` is `0`), so the assignment compiles. `Odd` compiles too: `name` becomes `string & number`, which is `never`, and the problem will only appear when someone tries to create an `Odd`.

### What is printed?

```ts
interface Prices { [item: string]: number }
const prices: Prices = { tea: 3 };
const total = prices.tea + prices.cake;
console.log(total, typeof prices.cake);
```

**Answer.** `NaN undefined`. The index signature makes `prices.cake` a `number` to the compiler, but at runtime it is `undefined`, and `3 + undefined` is `NaN`.

## Explain-back

- Explain the difference between `extends` and `&` when two declarations of a property conflict.
- Explain what `readonly tags: string[]` protects and what it does not, and how to protect the array too.
- Explain why an index signature can hide a missing-key bug, and two ways to make the compiler catch it.

## Review

- immediate: Write a callable interface with a property, and an interface with a read-only array.
- 1d: Predict whether given `extends` and `&` declarations compile, and what type a conflicting property gets.
- 7d: Decide your team's rule for `interface` versus `type` and write down one reason.
- 30d: Search a codebase for index signatures and check whether each read handles a missing key.
