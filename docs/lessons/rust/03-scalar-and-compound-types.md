# Scalar and compound types

**Track:** RUST  
**Lesson:** 03  
**Goal:** Select appropriate numeric, boolean, character, tuple, and array types.

## Why this matters
Rust scalar types include integers, floats, `bool`, and Unicode scalar `char`. Tuples group heterogeneous values; arrays contain a fixed number of values of one type. The compiler checks sizes and types.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Rust scalar types include integers, floats, `bool`, and Unicode scalar `char`. Tuples group heterogeneous values; arrays contain a fixed number of values of one type. The compiler checks sizes and types.

## Trace before running
Predict the types of `42`, `3.5`, `true`, `'🦀'`, `(200, false)`, and `[1, 2, 3]`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement `summarize_measurement((i32, bool)) -> String` that formats a value and whether it is verified. Use explicit types.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: use double quotes for a `char` or single quotes for a string slice. Explain the type difference.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
When would you choose a tuple rather than a struct?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain the difference between a Rust `char` and a byte.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
