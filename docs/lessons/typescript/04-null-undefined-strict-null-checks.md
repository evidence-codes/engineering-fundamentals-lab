# Null, undefined, and strict null checks

**Track:** TYPESCRIPT  
**Lesson:** 04  
**Goal:** Model absence explicitly and narrow values before using them.

## Why this matters
With strict null checks, `null` and `undefined` are distinct types. An optional property may be absent, so reading it produces a possibly undefined value. Use guards, defaults, or explicit unions rather than non-null assertions as a shortcut.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
With strict null checks, `null` and `undefined` are distinct types. An optional property may be absent, so reading it produces a possibly undefined value. Use guards, defaults, or explicit unions rather than non-null assertions as a shortcut.

## Trace before running
Predict the type of `user.email` when `email?: string`. Compare `if (user.email)`, `if (user.email !== undefined)`, and `user.email ?? 'unknown'`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Write `displayName(name: string | null | undefined): string`. Return a trimmed name when present and `Anonymous` when absent or blank.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: call `.toUpperCase()` on a `string | undefined`. Fix it with a safe narrowing strategy.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
List two ways a value can be absent in JavaScript and how TypeScript represents them.

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why `?.` and `??` solve different problems.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
