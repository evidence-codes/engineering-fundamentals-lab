# Compiler options and strictness

**Track:** TYPESCRIPT  
**Lesson:** 02  
**Goal:** Understand how compiler settings shape the guarantees TypeScript can provide.

## Why this matters
A type checker only enforces the rules you enable. `strict` turns on a family of checks, including strict null checking and safer function typing. These checks do not validate incoming JSON at runtime.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
A type checker only enforces the rules you enable. `strict` turns on a family of checks, including strict null checking and safer function typing. These checks do not validate incoming JSON at runtime.

## Trace before running
Set up a small project with `strict: true`. Compare the diagnostics for an untyped function parameter with and without `noImplicitAny`. Then explain why a clean compile does not prove that an API response is valid.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Create a `tsconfig.json` with `strict: true`, `noEmit: true`, and a modern target. Add a function that accepts an untyped parameter, inspect the error, then fix it with an intentional type.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: remove the type from a callback parameter and explain why the compiler may or may not infer it from context.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
Without looking back, name three guarantees strict mode improves and one thing it cannot guarantee.

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain the difference between static type checking and runtime validation.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
