# Variables, mutability, and shadowing

**Track:** RUST  
**Lesson:** 02  
**Goal:** Understand immutable bindings, mutable bindings, and deliberate shadowing.

## Why this matters
Rust bindings are immutable by default. `let mut` permits mutation. Shadowing creates a new binding with the same name and can change its type, while mutation changes the value without changing the binding's type.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Rust bindings are immutable by default. `let mut` permits mutation. Shadowing creates a new binding with the same name and can change its type, while mutation changes the value without changing the binding's type.

## Trace before running
Trace `let spaces = "  "; let spaces = spaces.len();`. Explain why the second binding can have a different type.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Write a function that trims an input, counts its characters, and returns the count. Use shadowing only when it improves clarity.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: mutate a value bound with plain `let`. Fix it and explain the compiler's complaint.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What is the difference between mutability and shadowing?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why immutable-by-default bindings are useful.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
