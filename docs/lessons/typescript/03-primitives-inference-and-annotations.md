# Primitive types, inference, and annotations

**Track:** TYPESCRIPT  
**Lesson:** 03  
**Goal:** Choose when to rely on inference and when an explicit annotation communicates a contract.

## Why this matters
TypeScript infers types from initial values and context. `const status = 'ready'` can infer a narrow literal type, while `let status = 'ready'` generally widens to `string`. An annotation states the intended contract; it should add clarity rather than repeat obvious information.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
TypeScript infers types from initial values and context. `const status = 'ready'` can infer a narrow literal type, while `let status = 'ready'` generally widens to `string`. An annotation states the intended contract; it should add clarity rather than repeat obvious information.

## Trace before running
Trace the inferred types of `const retries = 3`, `let retries = 3`, `const state = 'queued'`, and `let state = 'queued'`. Predict which assignments compile before checking.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement `createRetryPolicy(maxRetries: number, enabled: boolean): { maxRetries: number; enabled: boolean }`. Avoid redundant annotations on local variables whose types are obvious.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: assign a string to a variable initialized with a number. Read the diagnostic and explain the inferred type.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
Write down the difference between inference and annotation, then give one case where each is useful.

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why `const` does not always mean a deeply immutable value.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
