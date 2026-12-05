# Built-in types and zero values

**Track:** GO  
**Lesson:** 04  
**Goal:** Use Go's basic types and zero-value behaviour intentionally.

## Why this matters
Go is statically typed. Numeric types differ in size and signedness; `string` is immutable bytes conventionally containing UTF-8; `bool` has `false` as its zero value. Zero values make many structs useful without constructors.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Go is statically typed. Numeric types differ in size and signedness; `string` is immutable bytes conventionally containing UTF-8; `bool` has `false` as its zero value. Zero values make many structs useful without constructors.

## Trace before running
Predict the zero values of `int`, `float64`, `bool`, `string`, and a pointer. Explain why a zero-valued struct can still be valid.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Define a `RetryPolicy` struct with attempts, enabled, and label fields. Write a function that returns a useful default policy without unnecessary initialization.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: compare an `int` with an `int64` without conversion. Explain the type mismatch.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
Why does Go favour explicit conversions between numeric types?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain how zero values can simplify API design.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
