---
id: ts-01
title: What TypeScript checks and what it does not
minutes: 45
prerequisites: []
---

## Objectives

- Explain that TypeScript types are erased before the program runs and therefore cannot reject bad data at runtime.
- Predict which mistakes the compiler reports and which ones only appear when the program executes.
- Write a runtime check that turns an `unknown` value into a trusted, typed value.
- Recognise the "lying annotation" pattern, where a type is asserted on data that was never checked.

## Why this matters

TypeScript is a static type checker layered on top of JavaScript. It reads your source code, reports inconsistencies, and then produces plain JavaScript with every type removed. That last step — **type erasure** — is the single most important fact about the language. It means the compiler can only reason about values it can see in your code. Anything that arrives while the program runs (an HTTP body, a file, an environment variable, a message from a queue) is invisible to it. Engineers who forget this write annotations that *describe* data they never *checked*, and the resulting bugs surface far from their cause.

## Explanation

### Two phases: checking and running

Running a TypeScript program happens in two separate phases:

1. **Compile time.** `tsc` (or your editor) parses the source, infers types, and reports diagnostics such as `TS2345: Argument of type 'string' is not assignable to parameter of type 'number'`. No program code executes during this phase.
2. **Run time.** The emitted JavaScript runs in Node.js or a browser. By now every `: number`, `interface`, and `as` has been deleted. The runtime has no idea those annotations existed.

Because the two phases are separate, a successful compile proves something precise and limited: *the code is consistent with the types it declares*. It does not prove that the declared types match reality.

### What the compiler catches

The compiler is excellent at mistakes that are visible in the source:

- calling a function with the wrong number or kind of arguments;
- reading a property that does not exist on a type (`user.nmae`);
- forgetting that a value may be `undefined` (under `strictNullChecks`);
- returning the wrong kind of value from a function with a declared return type;
- passing a callback whose parameters do not line up with the caller's expectations.

### What the compiler cannot catch

- **External data.** `JSON.parse` returns `any`. `fetch(...).json()` resolves to `any` in the DOM typings and to `unknown` in some others. Either way, the shape is not verified.
- **Incorrect assertions.** `value as User` tells the compiler to *trust you*. If you are wrong, nothing complains.
- **Logic errors.** `return price - discount` type-checks even when the specification said `price * (1 - discount)`.
- **Values that violate a type's intent but not its structure.** A port of `-5` is still a `number`.

### `any` versus `unknown`

`any` switches checking off: you may call it, index it, and assign it anywhere. Errors flow silently from it into the rest of your program. `unknown` is the honest alternative — it means "a value exists but I know nothing about it". The compiler lets you hold an `unknown` value but refuses to let you use it until you **narrow** it with a runtime check:

```ts
function lengthOf(value: unknown): number {
  if (typeof value === 'string') {
    return value.length; // narrowed to string inside this branch
  }
  throw new TypeError('expected a string');
}
```

The `typeof` check is real JavaScript that survives erasure. The compiler understands it, so the check serves both phases: it protects the running program and it proves to the type checker that `value.length` is safe.

## Worked example

**Problem.** A service reads a port number from configuration. The configuration may come from JSON, so the value could be anything.

**Step 1 — choose the input type honestly.** The value comes from outside, so the parameter is `unknown`, not `number`. Declaring it `number` would push the responsibility for checking onto every caller, and the compiler would accept a lie from `JSON.parse` at each call site.

**Step 2 — list the valid domain.** A TCP port is an integer from 1 to 65535. Numeric strings such as `"8080"` are common in configuration files, so we decide to accept them too — a deliberate design choice, written down.

**Step 3 — check, then convert.**

```ts
export function toPort(value: unknown): number {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof n !== 'number' || !Number.isInteger(n)) {
    throw new TypeError(`port must be an integer, received ${JSON.stringify(value)}`);
  }
  if (n < 1 || n > 65535) throw new RangeError(`port out of range: ${n}`);
  return n;
}
```

**Reasoning.** `Number("")` is `0`, which is why empty strings are excluded before conversion. `Number.isInteger` rejects `NaN`, `Infinity` and `80.5` in one check. We throw different error classes so a caller can distinguish "wrong kind of value" from "right kind, wrong range". After the checks, the compiler knows `n` is a `number`, and so do we.

## Guided practice

Work through these in the IDE's challenge exercise before attempting the hidden tests:

1. Write `isRecord(value: unknown): value is Record<string, unknown>`. A record is a non-null object that is not an array. Ask yourself why `typeof null === 'object'` forces an extra check.
2. Use `isRecord` to read `value.name`. Notice that the type is still `unknown` — narrowing the container does not narrow its properties. Add a `typeof` check for the property.
3. Combine the two into a function that returns a typed object or throws. Run the tests after each step rather than at the end.

## Common mistakes

- **Annotating instead of checking.** `const cfg: Config = JSON.parse(text)` compiles because `any` is assignable to everything. The annotation is a claim, not a check.
- **Using `as` to silence an error.** An assertion moves the compiler's doubt into a future runtime bug. Prefer a check that narrows.
- **Trusting `typeof x === 'object'`.** It is also true for `null` and for arrays.
- **Forgetting `NaN`.** `typeof NaN === 'number'`. Use `Number.isFinite` or `Number.isInteger` when you need a real number.

## Trace before running

### Does this file compile under `strict`? If it does, what does it print when run?

```ts
const raw = '{"port": "8080"}';
const config: { port: number } = JSON.parse(raw);
console.log(config.port + 1);
```

**Answer.** It compiles. `JSON.parse` returns `any`, and `any` is assignable to `{ port: number }`, so the compiler accepts the annotation without checking it.
At runtime `config.port` is the *string* "8080", so `+` performs string concatenation and the program prints `80801`.
The annotation described what we hoped was true; nothing verified it.

### Which line produces a compile-time error, and what is the runtime output if you delete that line?

```ts
function double(n: number): number {
  return n * 2;
}
console.log(double(21));
console.log(double("21"));
const value: unknown = "21";
console.log(typeof value === "number" ? double(value) : "not a number");
```

**Answer.** Line 5, `double("21")`, is rejected: a string literal is not assignable to `number`.
Without it the program prints `42` and then `not a number`. Inside the conditional, `typeof value === "number"` narrows `unknown` to `number`, so `double(value)` is allowed; the check runs at runtime and the string fails it.

## Explain-back

- Explain type erasure to a colleague who believes that annotating a function parameter as `number` prevents strings from reaching it at runtime.
- Why is `unknown` safer than `any` for data arriving from outside your program? Describe what the compiler forces you to do with each.
- Give one bug the compiler catches and one bug it cannot catch, and explain the difference in terms of when information is available.

## Review

- immediate: Without looking, write a function `isNonEmptyString(value: unknown): value is string` and explain what the `value is string` return type tells the compiler.
- 1d: List three sources of data whose types the compiler cannot know (for example network responses). For each, describe the check you would perform before trusting it.
- 7d: Rewrite `const user: User = await response.json()` so the program fails loudly when the response does not match `User`. Explain why the original line type-checks.
