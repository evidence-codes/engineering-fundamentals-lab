---
title: Shapes that do not say what they mean
kind: debug
---

Types and helpers for an order service:

- `PaidOrder` is an `Order` whose status is known to be `'paid'`, with a `paidAt` date.
- `Config` has a `region` and a number of `retries`.
- `tally(words)` counts how often each word appears.
- `withTag(settings, tag)` returns a copy of the settings with one more tag, leaving the original unchanged.

The file does not compile, because of two type declarations. Once it compiles, two functions misbehave even though the compiler accepts them.

## Hints

- Concept: an interface may only *narrow* the properties it inherits. A type alias cannot be declared twice, whereas interfaces with the same name merge. An index signature claims that every key has a value. `readonly` is shallow: it protects the property, not the array inside it.
- Approach: read the two compile errors and decide what each declaration was meant to say. For `tally`, ask what `counts[word]` is the first time a word appears. For `withTag`, ask which object `push` changes.
- Mechanism: `status: 'paid'`; one declaration `type Config = { region: string; retries: number }`; `counts[word] = (counts[word] ?? 0) + 1`; `return { ...settings, tags: [...settings.tags, tag] }`, and `readonly string[]` so that the compiler catches the next `push`.

## On success

Each type now claims only what is true, and nothing changes the caller's data behind its back.

## Solution notes

1. **`PaidOrder` declared `status: string`**: TS2430, *Interface 'PaidOrder' incorrectly extends interface 'Order'*. An extending interface may narrow a property (`'paid'` is one of the `OrderStatus` values), never widen it. A `PaidOrder` must still be a valid `Order`.
2. **`type Config` was declared twice**: TS2300, *Duplicate identifier 'Config'*. That also caused TS2339 in `describeConfig`, where `retries` did not exist. Type aliases do not merge. Two `interface Config` declarations would have merged into one type, which is how libraries let you add properties (for example to `Window`). Within your own code, one declaration with both properties says it plainly.
3. **`tally`** did `counts[word] += 1`. The index signature tells the compiler that every key has a `number`, so it accepted the code, but a word seen for the first time has `undefined`, and `undefined + 1` is `NaN`. `(counts[word] ?? 0) + 1` handles the missing key. The compiler option `noUncheckedIndexedAccess` makes such reads `number | undefined` so that the compiler catches this.
4. **`withTag`** pushed onto `settings.tags`. `readonly tags: string[]` only prevents assigning a new array to `tags`; the array itself was still mutable, so the caller's settings changed. Returning a new object with a new array fixes the behaviour, and `readonly string[]` makes the compiler reject `push` in the future.
