# Variables, constants, and short declarations

**Track:** GO  
**Lesson:** 03  
**Goal:** Choose declarations deliberately and understand scope.

## Why this matters
`var` declares a variable and gives it a zero value when no initializer is supplied. `:=` declares and initializes variables inside functions. `const` declares compile-time constants. Short declarations are scoped to the block where they appear.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
`var` declares a variable and gives it a zero value when no initializer is supplied. `:=` declares and initializes variables inside functions. `const` declares compile-time constants. Short declarations are scoped to the block where they appear.

## Trace before running
Predict the values of `var count int`, `enabled := true`, and `const limit = 5`. Identify where `:=` is legal.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Write a function that uses a constant retry limit, a zero-valued counter, and a short declaration for a calculated result.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: use `:=` at package scope. Explain why it fails and rewrite it correctly.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
Name the zero value for `int`, `bool`, and `string`.

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain how declaration choice affects scope and initialization.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
