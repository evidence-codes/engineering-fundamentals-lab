# TypeScript 01 — Typed functions and contracts

**IDE exercise:** `ts-day-01-ex-01` · Foundation · 35–50 minutes

## Why this matters
A function is a boundary: it receives values, performs work, and returns a result. Type annotations make the contract visible to the compiler and to other engineers. They do not validate untrusted data at runtime.

## Outcomes
- Annotate parameters and return values.
- Distinguish inference from explicit annotation.
- Explain why a return type is part of a function's contract.
- Implement and test a small pure function.

## Recall before reading
1. What is the difference between a parameter and an argument?
2. What does a function return if it reaches the end without a return statement?
3. Does TypeScript validate an HTTP request body at runtime?

## 1. Inputs and outputs
```ts
function add(left: number, right: number): number {
  return left + right;
}
const total = add(12, 5);
```
The names before the colon are parameters; the types after the colon describe the values accepted. The final `: number` describes the result. The values `12` and `5` are arguments.

## 2. Inference is still typing
```ts
const language = 'TypeScript'; // inferred as string
const retries: number = 3;     // explicit annotation
```
Use inference for obvious local values. Add annotations where they clarify a public boundary or an important contract. Do not mechanically annotate every variable.

## 3. Pure functions
```ts
function formatProfile(name: string, age: number): string {
  return `${name} is ${age} years old.`;
}
```
A pure formatter returns a value and has no hidden side effect. It does not print. Returning a value lets the caller display, store, or test it.

## Trace before running
Predict the exact result of `formatProfile('Ada', 28)`, then `formatProfile('Lin', 35)`. Write both predictions down before using the editor.

## Guided practice
Change the function to return `"Grace (37)"`. Keep the parameter and return types explicit. Explain why printing is different from returning.

## Independent browser IDE exercise
Open **TypeScript → Build a typed profile formatter** (`ts-day-01-ex-01`). Implement the function. It must accept a string and number, return the exact sentence in the prompt, and not use `any` or print from inside the function.

## Debugging challenge
```ts
function getLabel(id: number): string {
  return id;
}
```
Explain the contract violation, then fix it in two ways: convert the number to text, or change the declared return type.

## Retrieval challenge
Without notes, write a typed function that converts minutes to seconds. State its parameter and return types. Explain one runtime problem a compile-time type cannot prevent.

## Explain-back
Explain why the return type is a promise made by an implementation to its callers. Give one bug it can prevent and one runtime problem it cannot prevent.

## Completion check
- [ ] Predicted output before running.
- [ ] Solved the IDE task without copying a solution.
- [ ] Explained the debugging error.
- [ ] Can reproduce the function tomorrow without notes.
