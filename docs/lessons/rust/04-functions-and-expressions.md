# Functions, statements, and expressions

**Track:** RUST  
**Lesson:** 04  
**Goal:** Use function signatures and expression return values correctly.

## Why this matters
Rust functions declare parameter and return types. A final expression without a semicolon is returned; a statement ending in a semicolon evaluates to unit `()`. This distinction is central to idiomatic Rust.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Rust functions declare parameter and return types. A final expression without a semicolon is returned; a statement ending in a semicolon evaluates to unit `()`. This distinction is central to idiomatic Rust.

## Trace before running
Predict the return type of a block whose final line is `value + 1` versus `value + 1;`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement `fn discounted_price(price: f64, percent: f64) -> f64` using a final expression. State the assumptions about valid percentages.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: add a semicolon to the return expression and inspect the mismatch with the declared return type.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What does a semicolon do to the final expression in a block?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain how Rust makes return values visible in function signatures.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
