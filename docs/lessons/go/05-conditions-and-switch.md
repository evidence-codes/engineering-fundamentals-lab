# Conditions and switch statements

**Track:** GO  
**Lesson:** 05  
**Goal:** Express branching clearly without relying on truthy/falsy coercion.

## Why this matters
Go conditions must be boolean expressions. `if` may include a short statement; `switch` supports expressions and cases without implicit fallthrough by default. This makes branching explicit.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Go conditions must be boolean expressions. `if` may include a short statement; `switch` supports expressions and cases without implicit fallthrough by default. This makes branching explicit.

## Trace before running
Trace an `if value, ok := cache[key]; ok` statement. Identify the scope of `value` and `ok`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement `classifyStatus(code int) string` using a switch for success, client error, server error, and unknown values.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: write `if count {}` and fix the compile error. Explain the difference from JavaScript conditions.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
When is a switch clearer than a long if/else chain?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why Go requires boolean conditions.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
