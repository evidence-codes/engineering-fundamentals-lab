---
title: The copy that was not a copy
kind: debug
---

Catalogue helpers:

- `SAMPLE` — an example product: `{ id: 'p1', name: 'Pen', price: 3 }`.
- `makeProduct(id, name, price)` — creates a product with no tags.
- `rename(product, name)` — returns a renamed product; the original is unchanged.
- `withTag(product, tag)` — returns a product with `tag` added to its tags; the original's tags are unchanged.

Two declarations do not compile. After fixing them, two tests show the *original* products being changed by functions that should only return new ones. Keep the `Product` interface as it is.

## Hints

- Concept: an object literal must match its declared type exactly — no missing required properties and no unknown ones — and a spread copy shares nested arrays with the original.
- Approach: read each compile error's code: one is about a property that is not in `Product`, one about a property that is required but absent. Then, for each failing test, find the line that writes to an object the function received.
- Mechanism: TS2353 means remove the unknown property (or add it to the type, if it belongs there); TS2741 means add the missing property. Return `{ ...product, name }` instead of assigning; build a new array with `[...(product.tags ?? []), tag]`.

## On success

You fixed two shape errors the compiler caught and two mutation bugs it could not — the second of them hidden inside an apparently correct spread copy.

## Solution notes

1. **`currency: 'EUR'`** in `makeProduct`'s returned literal is an excess property (TS2353): `Product` has no `currency`. If products really need a currency, the interface should say so; otherwise the property is a typo or leftover.
2. **`SAMPLE`** was missing `price` (TS2741). The error appears at the declaration, not where `price` is used later.
3. **`rename`** assigned `product.name = name` and returned the same object, so the caller's product changed. `{ ...product, name }` returns a new object.
4. **`withTag`** made a new top-level object but kept `tags: product.tags`, then pushed into it — the original's array changed too, because spread copies only one level. Creating a new array (`[...(product.tags ?? []), tag]`) fixes it, and also handles products without tags.
