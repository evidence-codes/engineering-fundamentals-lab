# Control flow and loops

**Track:** RUST  
**Lesson:** 05  
**Goal:** Use if expressions, loop, while, and for with clear ownership of iteration.

## Why this matters
Rust `if` is an expression, so both branches must produce compatible types when used as a value. `loop` repeats until broken, `while` checks a condition, and `for` commonly iterates over ranges or collections.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Rust `if` is an expression, so both branches must produce compatible types when used as a value. `loop` repeats until broken, `while` checks a condition, and `for` commonly iterates over ranges or collections.

## Trace before running
Predict the value of `let label = if ready { "go" } else { "wait" };`. Explain why the branches must agree.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Write `sum_positive(values: &[i32]) -> i32` using a `for` loop. Do not mutate the borrowed slice.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: use an integer as an `if` condition. Rewrite it as a boolean comparison.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
When is `for` preferable to manually indexing a collection?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why an `if` expression needs compatible branch types.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
