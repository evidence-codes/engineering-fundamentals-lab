# TypeScript 01 — Typed functions and contracts

**IDE exercise:** `ts-day-01-ex-01` · **Level:** Foundation · **Estimated time:** 35–50 minutes

## Why this matters

A function is a boundary: it receives values, performs work, and returns a result. A type annotation makes the contract visible to both the compiler and the next engineer. It does not validate untrusted runtime input; it describes what the program expects at compile time.

## Learning outcomes

By the end, you can:
- annotate parameters and return values;
- distinguish an inferred type from an explicit annotation;
- explain why a function's return type is part of its contract;
- implement and test a small pure function.

## Recall before reading

Without running code, answer:
1. What is the difference between a parameter and an argument?
2. What does a function return if it reaches the end without a return statement?
3. Does TypeScript check a value received from an HTTP request at runtime?

Write your answers down. Revisit them after the exercise.

## 1. A function has inputs and an output

```ts
function add(left: number, right: number): number {
  return left + right;
}

const total = add(12, 5);
```

- `left: number` and `right: number` describe the parameters.
- `: number` after the closing parenthesis describes the return type.
- `12` and `5` are arguments supplied at the call site.
- TypeScript checks that the returned expression is compatible with `number`.

The compiler can infer the return type here. Writing it explicitly is still useful at public boundaries because it makes the intended contract clear.

## 2. Inference is not the same as no types

```ts
const language = 'TypeScript'; // inferred as string
const retries: number = 3;     // explicitly annotated
```

Prefer inference for obvious local values. Use annotations where they clarify a boundary, prevent accidental widening, or document an important contract. Do not add types mechanically to every variable.

## 3. Pure functions are easier to reason about

A pure function's result depends only on its inputs and it does not mutate external state. A formatter is a useful example: same inputs, same output, no hidden side effects.

```ts
function formatProfile(name: string, age: number): string {
  return `${name} is ${age} years old.`;
}
```

Notice that the function returns a string. It does not call `console.log`. Returning a value lets other code decide whether to display it, store it, or test it.

## Trace it before running

For `formatProfile('Ada', 28)`, predict the exact returned string. Then change the arguments to `('Lin', 35)` and predict again.

## Guided practice

Change the example so that it returns `"Grace (37)"`. Keep the parameter types and return type explicit. Explain why logging the result is different from returning it.

## Independent IDE exercise

Open **TypeScript → Build a typed profile formatter** in the browser editor. Implement `formatProfile(name, age)`.

Acceptance criteria:
- the function accepts a `string` and a `number`;
- the return type is `string`;
- it returns the exact sentence shown in the prompt;
- it does not use `any` or print from inside the function.

Run the hidden tests only after you have a first attempt. If a test fails, read the assertion and identify which part of the contract your code violates.

## Debugging challenge

This function has a type error:

```ts
function getLabel(id: number): string {
  return id;
}
```

Before changing it, explain why the implementation violates the declared contract. Then fix it in two different ways: one that converts the number to text, and one that changes the function's declared return type.

## Retrieval challenge

Without looking above:
1. Write a typed function that converts minutes to seconds.
2. State its parameter and return types.
3. Explain what TypeScript checks and what it cannot guarantee about external runtime input.

## Explain-back

In your own words, explain why a return type is a promise made by the function implementation to its callers. Include one example of a bug it can prevent and one runtime problem it cannot prevent.

## Completion check

- [ ] I predicted the output before running the example.
- [ ] I implemented the IDE task without copying a solution.
- [ ] I can explain the compiler error in the debugging challenge.
- [ ] I can reproduce the function tomorrow without looking at this lesson.
