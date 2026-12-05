# Arrays, tuples, and readonly data

**Track:** TYPESCRIPT  
**Lesson:** 05  
**Goal:** Distinguish variable-length collections from fixed-shape sequences.

## Why this matters
`T[]` models a collection of values of type T. A tuple models positions with specific types and often a known length. `readonly` prevents mutation through that reference; it does not freeze the underlying JavaScript object at runtime.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
`T[]` models a collection of values of type T. A tuple models positions with specific types and often a known length. `readonly` prevents mutation through that reference; it does not freeze the underlying JavaScript object at runtime.

## Trace before running
Predict whether `const point: [number, number] = [4, 8]` accepts a third element. Compare it with `number[]` and `readonly [number, number]`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement `firstAndCount<T>(items: readonly T[]): { first: T | undefined; count: number }`. Do not mutate the input.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: attempt to push into a readonly array. Explain whether the failure is compile-time or runtime.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
When would a tuple communicate a better contract than an array?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain the limits of TypeScript readonly guarantees.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
