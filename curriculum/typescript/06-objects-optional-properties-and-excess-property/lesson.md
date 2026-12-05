---
id: ts-06
title: Objects, optional properties, and excess-property checks
minutes: 60
prerequisites: [ts-05]
status: draft
---

## Objectives

- Describe object shapes with type aliases and interfaces, including optional (`?`) and `readonly` properties and index signatures (`Record<K, V>`).
- Explain structural typing: an object is compatible with a type if it has the required properties, whatever else it has.
- Predict when TypeScript reports an *excess property* error — fresh object literals only — and why that check exists.
- Update objects immutably with spread syntax, and recognise when a shallow copy still shares nested data.

## Recall before reading

- From lesson 4: what is the difference between `nickname?: string` and `nickname: string | undefined`?
- From lesson 5: which array methods mutate, and what does `readonly` guarantee?
- In a language you know, are two classes with the same fields interchangeable? Should they be?

## Why this matters

Most data in a TypeScript application is plain objects: API payloads, configuration, component props, database rows. Their types decide whether a typo in a property name is caught (`colour` instead of `color`), whether a missing field is caught at construction time or crashes later, and whether an "update" function silently modifies the caller's object. TypeScript's object typing is *structural* — it cares about shape, not names — which is flexible and occasionally surprising. Knowing exactly when the compiler checks for unknown properties, and when a spread copy is not a deep copy, prevents two of the most common data bugs in TypeScript code.

## Explanation

### Describing shapes

```ts
type Point = { x: number; y: number };          // type alias
interface User {                                // interface
  readonly id: string;
  name: string;
  nickname?: string;                            // optional
}
type Scores = Record<string, number>;           // index signature: any string key
type Flags = Record<'beta' | 'darkMode', boolean>;   // exactly these keys
```

Interfaces and type aliases are interchangeable for object shapes in most code. Interfaces can be extended and merged; aliases can also name unions and other non-object types. Pick one convention per codebase.

`readonly` forbids assignment through that type — compile time only, and shallow, exactly like `readonly` arrays in lesson 5.

### Structural typing

```ts
interface Named { name: string }
const product = { name: 'Pen', price: 3 };
const n: Named = product;          // OK: product has a name; price is extra
```

TypeScript checks that the *required* properties exist with compatible types. Extra properties are allowed, because an object with more information is still usable where less is needed. Two unrelated interfaces with the same properties are interchangeable.

### Excess property checks

There is one exception, designed to catch typos:

```ts
const n: Named = { name: 'Pen', price: 3 };
// error TS2353: Object literal may only specify known properties, and 'price' does not exist in type 'Named'
```

When a **fresh object literal** is assigned directly to a typed location — a variable with a type annotation, a parameter, a return value — extra properties are an error, because nothing else could ever read them. Assign the same object through an intermediate variable and the check does not apply. That is why passing `{ colour: 'red' }` directly to `update(settings: SettingsUpdate)` is caught, but `const u = { colour: 'red' }; update(u)` is only caught if `SettingsUpdate` has no property in common with `u` (TypeScript's "weak type" check). Index signatures such as `Record<string, unknown>` accept any key and switch the check off entirely.

### Missing required properties

```ts
const u: User = { id: 'u1' };
// error TS2741: Property 'name' is missing in type '{ id: string; }' but required in type 'User'.
```

Errors appear where the object is created, not where the missing property is later used.

### Immutable updates with spread

```ts
const renamed = { ...user, name: 'Ada' };      // new object; user is unchanged
const merged = { ...defaults, ...overrides };  // later properties win
```

Spread copies **one level**. Nested objects and arrays are shared between the copy and the original:

```ts
const copy = { ...user, tags: user.tags };
copy.tags.push('admin');        // also changes user.tags
const safe = { ...user, tags: [...user.tags, 'admin'] };   // new array
```

Updating nested data immutably means copying each level you change.

### Absent versus undefined

`'nickname' in user` tests whether the property exists; `user.nickname !== undefined` tests its value. For optional properties they usually agree — but with spread, `{ ...user, nickname: undefined }` *has* the key with value `undefined`, which overrides a value from an earlier spread. When merging partial updates, skip `undefined` values explicitly if "not provided" should mean "keep the current value".

## Worked example

**Task.** Apply a partial profile update without mutating the original or accepting unknown fields.

```ts
interface Profile {
  readonly id: string;
  name: string;
  address: { city: string; country: string };
}
type ProfileUpdate = {
  name?: string;
  address?: Partial<Profile['address']>;
};

export function updateProfile(current: Profile, update: ProfileUpdate): Profile {
  return {
    ...current,
    ...(update.name !== undefined && { name: update.name }),
    address: { ...current.address, ...update.address },
  };
}
```

**Reasoning.**

- `ProfileUpdate` lists exactly the updatable fields, so `updateProfile(p, { nmae: 'Ada' })` is an excess-property error at the call site. `id` is absent from it, so it cannot be changed.
- `Partial<Profile['address']>` makes every address field optional — a built-in utility type (lesson 12).
- The result is a new object, and `address` is a new nested object; `current.address` is never modified. Spreading `current.address` alone would share it.
- `name` is only included when provided, so `{ name: undefined }` does not erase the current name.

## Guided practice

1. Before the challenge, write the `SettingsUpdate` type by hand from the description. Then call `applyUpdate` with a misspelled key in a scratch line and read the error.
2. Implement `applyUpdate` with a single top-level spread, run the tests, and read the failing nested-update and mutation tests. Then copy the nested level too.
3. For `changedKeys`, notice what type `Object.keys` returns and why; use a typed list of keys instead.

## Common mistakes

- **Typing updates as `Record<string, unknown>` or `any`.** It disables excess-property checks; typos pass silently.
- **Assuming spread is a deep copy.** Nested objects and arrays are shared.
- **Mutating parameters.** `user.name = x` inside a helper changes the caller's object.
- **Expecting excess-property checks through variables.** They only apply to fresh literals.
- **Treating `Object.keys(obj)` as `(keyof T)[]`.** It returns `string[]`, because structural typing allows extra keys at runtime.

## Cross-language connection

Go structs are *nominal*: two struct types with the same fields are different types, and struct literals with unknown field names never compile. Go copies structs by value on assignment — but slices and maps inside them are shared, exactly like nested arrays after a TypeScript spread (Go lesson 11). Rust structs are also nominal, and their fields are moved or explicitly cloned (Rust lessons 6–7), so a "shallow copy shares nested data" bug cannot happen silently there.

## Trace before running

### Which assignments compile?

```ts
interface Point { x: number; y: number }
const a: Point = { x: 1, y: 2, z: 3 };
const raw = { x: 1, y: 2, z: 3 };
const b: Point = raw;
const c: Point = { x: 1 };
function draw(p: Point) {}
draw({ x: 0, y: 0, label: 'origin' });
```

**Answer.** `a` fails (TS2353, excess property `z` in a fresh literal). `b` compiles: `raw` is not a fresh literal, and structural typing allows extra properties. `c` fails (TS2741, `y` is missing). `draw(...)` fails: an object literal passed directly as an argument is fresh, so `label` is an excess property.

### What does this print?

```ts
const original = { name: 'Pen', tags: ['office'] };
const copy = { ...original, name: 'Marker' };
copy.tags.push('sale');
console.log(original.name, original.tags);
```

**Answer.** `Pen [ 'office', 'sale' ]`. Spread created a new top-level object, so `name` is independent, but `tags` refers to the same array in both objects. `{ ...original, tags: [...original.tags] }` would copy it.

## Explain-back

- Explain structural typing, and why an object with extra properties is assignable to a type with fewer.
- Explain exactly when TypeScript reports excess properties, and why the check is limited to fresh object literals.
- Explain what spread copies and what it shares, and how to update nested data immutably.

## Review

- immediate: From memory, write an immutable update function for an object with one nested object, without sharing the nested level.
- 1d: Predict which of six object assignments compile, mixing fresh literals, variables, missing and extra properties.
- 7d: Explain to a Go developer the difference between structural and nominal typing, with one advantage of each.
- 30d: Search a codebase for update helpers typed with `any` or `Record<string, unknown>` and give them precise update types.
