---
id: ts-08
title: Union and intersection types
minutes: 55
prerequisites: [ts-07]
status: draft
---

## Objectives

- Read `A | B` as "a value of one of these types" and `A & B` as "a value that is both", and predict which properties each allows you to use.
- Explain why only members shared by every part of a union are available without narrowing, and narrow with `typeof` and `Array.isArray` to reach the rest.
- Choose between `(string | number)[]` and `string[] | number[]`.
- Combine object types with `&`, and predict when an intersection becomes `never`.
- Recognise that an intersection type describes a value's shape, not how two values are merged at run time.

## Recall before reading

- From lesson 4: what does `string | undefined` force you to do before calling a string method?
- From lesson 6: when does TypeScript report an excess property on an object literal?
- From lesson 7: why was a union parameter better than two overloads that returned the same type?

## Why this matters

Real data rarely has one shape. An id might be a number from the database or a string from a URL; a configuration value might be a string or a list; an API response might be a record with extra audit fields. Unions describe "one of these"; intersections describe "all of these at once". Choosing the wrong one gives types that are too loose — accepting mixed lists or half-filled records — or so strict that they cannot be satisfied at all. Both mistakes compile in some places and fail confusingly in others, which is why the two operators are worth learning together.

## Explanation

### Unions: one of several types

```ts
type Id = string | number;

function show(id: Id): string {
  return id.toString();            // fine: both string and number have toString
  // return id.toUpperCase();      // error TS2339: Property 'toUpperCase' does not exist on type 'string | number'
}
```

A value of a union type could be any member, so TypeScript only lets you use what **every** member has. To use something specific, *narrow* first:

```ts
function normalise(id: Id): string {
  if (typeof id === 'number') return String(id);   // here id: number
  return id.trim().toLowerCase();                  // here id: string
}
```

`typeof` narrows primitives; `Array.isArray(x)` narrows arrays. Lesson 10 covers narrowing in depth; these two are enough here.

### Union of arrays versus array of unions

```ts
let mixed: (string | number)[] = ['a', 1];       // each element may be either
let uniform: string[] | number[] = ['a', 'b'];   // all strings, or all numbers
uniform = [1, 2];
uniform = ['a', 1];                               // error: mixed lists are not allowed
```

Pick the one that matches the data. A spreadsheet column can be `string[] | number[]`; a row of cells is `(string | number)[]`.

### Intersections: all of several types

```ts
type BaseRecord = { id: string; title: string };
type AuditInfo = { updatedBy: string; updatedAt: string };
type AuditedRecord = BaseRecord & AuditInfo;     // has all four properties

const r: AuditedRecord = { id: '1', title: 'Plan', updatedBy: 'ada', updatedAt: '2025-01-01T00:00:00Z' };
```

An intersection of object types requires every property of every part. Using `|` here by mistake makes the type *looser*: `BaseRecord | AuditInfo` accepts a record that has only an id and a title.

### When an intersection is impossible

```ts
type Order = { id: string; status: 'paid' | 'shipped' };
type DraftOrder = Order & { status: 'draft' };   // status would have to be 'paid'|'shipped' AND 'draft'
```

No value satisfies both, so TypeScript reduces `DraftOrder` to `never`. Every attempt to build one fails — often with the confusing *Type 'string' is not assignable to type 'never'* on each property. To replace a property rather than add to it, remove it first: `Omit<Order, 'status'> & { status: 'draft' }`.

### Types describe shapes; spreads decide values

```ts
function withOverrides(defaults: Settings, overrides: Partial<Settings>): Settings {
  return { ...overrides, ...defaults };   // compiles — and the defaults always win
}
```

The type `Settings` is satisfied either way. Which value ends up in the object depends only on the order of the spreads at run time: later spreads overwrite earlier ones. The type system cannot tell you that you got the order backwards.

## Worked example

**Task.** Accept a list of tags as either one comma-separated string or an array, and return clean, unique tags.

```ts
export function parseTags(input: string | readonly string[]): string[] {
  const raw = typeof input === 'string' ? input.split(',') : input;
  const tags: string[] = [];
  for (const tag of raw) {
    const clean = tag.trim().toLowerCase();
    if (clean !== '' && !tags.includes(clean)) tags.push(clean);
  }
  return tags;
}

parseTags('Rust, go,rust');        // ['rust', 'go']
parseTags(['TS', ' ts ', '']);     // ['ts']
```

**Reasoning.**

- The union parameter accepts both forms callers really have; no overloads are needed because the result type is always `string[]` (lesson 7).
- One `typeof` check converts the union into a single shape, `readonly string[]`, early. The rest of the function deals with one type only.
- `readonly string[]` in the parameter accepts both mutable and readonly arrays and promises the function does not change the caller's array (lesson 5).

## Guided practice

1. In the challenge, write `normaliseId` and hover over `id` in each branch. Where does its type change?
2. Write `describeList`'s parameter type so that `['a', 1]` is rejected. Which of the two array forms does that?
3. Define `AuditedRecord` first with `|` and read which hidden-test contract fails. Then switch to `&`.

## Common mistakes

- **Calling a member that only some union members have.** Narrow first.
- **`(A | B)[]` when every element has the same type.** Use `A[] | B[]`.
- **`|` where you meant "has both".** Unions are looser; intersections are stricter.
- **Intersecting incompatible property types.** The result is `never`; use `Omit<…> & …` to replace a property.
- **Trusting the type to fix spread order.** Later spreads win at run time, whatever the type says.

## Cross-language connection

Go has no union types: a value that "could be a string or a number" is usually an interface (`any`, or one with methods) inspected with a type switch, so the compiler does not limit which members you use. Rust's closest equivalent is an `enum` with data (Rust lesson 12), which is tagged — every value says which variant it is, and `match` must handle all of them. TypeScript unions are untagged by default; lesson 9 adds discriminant properties to get Rust-like exhaustive handling. Neither Go nor Rust has an intersection of struct types; they compose with embedding (Go) or by putting one struct inside another (Rust).

## Trace before running

### Which lines are errors?

```ts
function size(value: string | string[]): number {
  const a = value.length;          // line A
  const b = value.slice(1);        // line B
  const c = value.join(',');       // line C
  return a;
}
```

**Answer.** Only line C. Strings and arrays both have `length` and `slice`, so lines A and B type-check (`b` has type `string | string[]`). `join` exists only on arrays: TS2339 *Property 'join' does not exist on type 'string | string[]'*.

### What is `merged.retries` at run time, and what is its type?

```ts
type Retry = { retries: number };
const defaults: Retry = { retries: 3 };
const fromUser: Partial<Retry> = { retries: undefined };
const merged: Retry = { ...defaults, ...fromUser };
```

**Answer.** The value is `undefined`, although the declared type says `number`. A spread copies a property whose value is `undefined`, overwriting 3. With default settings TypeScript treats `retries?: number` as also allowing `undefined`, so this compiles. Lesson 6's rule applies: skip `undefined` values when merging, or enable `exactOptionalPropertyTypes`.

## Explain-back

- Explain why a value of type `string | number` cannot call `toUpperCase` without narrowing, but can call `toString`.
- Explain the difference between `(string | number)[]` and `string[] | number[]`, with a real example of each.
- Explain why `Order & { status: 'draft' }` became `never`, and how to write the type that was intended.

## Review

- immediate: Write a function that accepts `string | string[]` and returns a single string, narrowing once.
- 1d: Predict which members are usable on three unions without narrowing.
- 7d: Explain to a Go developer what a TypeScript union guarantees and what it does not check at run time.
- 30d: Find a type in your code that uses `|` where `&` was meant, or the reverse.
