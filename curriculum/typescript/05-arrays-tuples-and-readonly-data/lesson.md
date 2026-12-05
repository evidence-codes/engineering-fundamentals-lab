---
id: ts-05
title: Arrays, tuples, and readonly data
minutes: 55
prerequisites: [ts-04]
status: draft
---

## Objectives

- Type collections as arrays (`T[]`), read-only arrays (`readonly T[]`) and tuples (`[string, number]`), and explain what each promises.
- Accept `readonly` parameters so functions can be called with any array and cannot mutate their input.
- Recognise which array methods mutate (`sort`, `reverse`, `push`, `splice`) and use non-mutating alternatives (`toSorted`, spread, `slice`).
- Explain that `readonly` is a compile-time guarantee only, and that it is shallow.

## Recall before reading

- From lesson 4: what type does `items[0]` have for `items: string[]`, and why can that be misleading?
- From lesson 3: what does `as const` do to an array literal?
- Have you ever passed an array to a function and found it changed afterwards? What did the function do?

## Why this matters

Arrays are shared by reference. When a function sorts or pushes into the array it was given, every other part of the program holding that array sees the change. These bugs appear far from their cause — a dashboard shows data in the wrong order because a helper sorted it in place three calls earlier. TypeScript can prevent the whole category: a `readonly` parameter type makes mutation a compile error inside the function and documents to callers that their data is safe. Tuples add a second kind of precision: a fixed-length array whose positions have their own types, which is how functions return pairs and how `Object.entries` describes its results.

## Explanation

### Array types

```ts
const ids: string[] = [];             // same as Array<string>
const matrix: number[][] = [[1, 2], [3, 4]];
const mixed: (string | number)[] = ['a', 1];   // parentheses matter: string | number[] is different
```

### Read-only arrays

```ts
function total(values: readonly number[]): number {
  values.push(4);     // error: Property 'push' does not exist on type 'readonly number[]'
  return values.reduce((sum, v) => sum + v, 0);
}
```

`readonly number[]` (also written `ReadonlyArray<number>`) removes every mutating method and index assignment. A mutable `number[]` is assignable *to* a `readonly number[]` parameter, so callers can pass anything — but a `readonly` array cannot be passed where a mutable one is expected. Accepting `readonly T[]` therefore makes a function more widely usable, not less.

### Mutating and non-mutating methods

| Mutates the array | Returns a new array instead |
|---|---|
| `sort`, `reverse` | `toSorted`, `toReversed` (ES2023), or `[...arr].sort()` |
| `push`, `pop`, `shift`, `unshift` | `[...arr, x]`, `arr.slice(0, -1)`, `arr.slice(1)` |
| `splice` | `toSpliced`, `slice` + spread |
| `arr[i] = x` | `arr.with(i, x)` (ES2023), `map` |

`map`, `filter`, `slice`, `concat` and `reduce` never mutate.

### The default sort is a trap

`[10, 9, 100].sort()` returns `[10, 100, 9]`: without a comparator, `sort` converts elements to strings and compares them as text. Numbers need `(a, b) => a - b` (ascending) or `(a, b) => b - a` (descending). TypeScript does not warn about this — the call is type-correct.

### Tuples

```ts
type Entry = [key: string, count: number];         // labels document positions
const entry: Entry = ['apples', 3];
const [key, count] = entry;                         // destructuring
type Point = readonly [x: number, y: number];       // fixed and immutable
type Range = [start: number, end?: number];         // optional last element
```

A tuple has a fixed length and a type per position. Returning a tuple is a lightweight way to return two values (`useState` in React returns one). For more than two or three values, an object with named properties is clearer.

### `as const` and literal tuples

```ts
const origin = [0, 0] as const;     // readonly [0, 0]
const sizes = ['s', 'm', 'l'] as const;
type Size = (typeof sizes)[number]; // 's' | 'm' | 'l'
```

### `readonly` is compile-time and shallow

`readonly` disappears when TypeScript compiles to JavaScript: code that escapes the type system (`any`, plain JS callers) can still mutate. `Object.freeze` enforces immutability at runtime — but only one level deep, like `readonly`. A `readonly User[]` stops you replacing elements, not changing `users[0].name`; `readonly` on the element type's properties is needed for that.

## Worked example

**Task.** Return the three highest scores without changing the caller's array.

```ts
export function topThree(scores: readonly number[]): number[] {
  return scores.toSorted((a, b) => b - a).slice(0, 3);
}
```

**Reasoning.**

- `readonly number[]` lets callers pass mutable arrays, frozen arrays and `as const` literals, and turns an accidental `scores.sort(...)` into a compile error: `sort` does not exist on a read-only array.
- `toSorted` returns a sorted copy, and the comparator sorts numerically (descending). Without it, `[90, 100, 85]` would sort as text.
- `slice(0, 3)` is safe for short arrays: it returns as many elements as exist.
- The return type is a fresh mutable `number[]`: the caller owns the result and may modify it.

## Guided practice

1. In the challenge, change every parameter to `readonly` *first*. Read the compile errors that appear in the starter: each marks a place where the function mutated its input.
2. Implement `sortedCopy` and run the tests with a frozen input. Try `values.sort()` via a cast to see what happens at runtime when `readonly` is bypassed.
3. Write `minMax`'s return type as a labelled tuple, and decide what to return for an empty array.

## Common mistakes

- **Sorting the caller's array.** `sort` and `reverse` mutate in place and return the same array.
- **Sorting numbers without a comparator.** The default comparison is textual.
- **Mutable parameter types for read-only use.** They reject `readonly` arrays and allow accidental mutation.
- **Assuming `readonly` is deep or enforced at runtime.** It is neither.
- **Long tuples.** `[string, number, boolean, string]` is unreadable at the call site; use an object.

## Cross-language connection

Go slices are also shared views: a function receiving a slice can modify its elements in place, and `sort.Ints` sorts in place (Go lesson 11). Go has no read-only slice type, so the convention is documentation and copying. Rust encodes the distinction in the type system and enforces it at compile time *and* at runtime by construction: `&[T]` is a shared, read-only borrow and `&mut [T]` an exclusive mutable one (Rust lessons 8–10). TypeScript's `readonly T[]` gives the read-only half of that guarantee, but only at compile time.

## Trace before running

### What does this print?

```ts
const scores = [10, 9, 100];
const sorted = scores.sort();
console.log(sorted, scores, sorted === scores);
```

**Answer.** `[10, 100, 9] [10, 100, 9] true`. `sort` sorts in place and returns the same array, so `scores` changed too. Without a comparator the numbers are compared as strings, and `'100' < '9'` because `'1' < '9'`.

### Which lines fail to compile?

```ts
const point: [number, number] = [4, 8];
point.push(15);
const fixed: readonly [number, number] = [4, 8];
fixed.push(15);
const three: [number, number] = [4, 8, 15];
function head(xs: number[]) { return xs[0]; }
head(fixed);
```

**Answer.** `point.push(15)` compiles — mutable tuples keep `push`, a known gap. `fixed.push(15)` fails: `push` does not exist on a `readonly` tuple. `const three` fails: *Source has 3 element(s) but target allows only 2*. `head(fixed)` fails: a `readonly [number, number]` is not assignable to a mutable `number[]`. Declaring `head(xs: readonly number[])` would accept it.

## Explain-back

- Explain why a function that only reads an array should take `readonly T[]`, and why that makes it *easier* to call.
- Explain the difference between `sort` and `toSorted`, and why `[10, 9, 100].sort()` gives a surprising result.
- Explain what a tuple type is, when you would return one, and when an object is better.

## Review

- immediate: From memory, write `topThree(scores: readonly number[]): number[]` without mutating the input.
- 1d: List four mutating array methods and a non-mutating alternative for each.
- 7d: Explain to a Rust developer how TypeScript's `readonly T[]` compares with `&[T]`, including what it does not guarantee.
- 30d: Search a codebase for `.sort(` calls and check each for in-place mutation and missing comparators.
