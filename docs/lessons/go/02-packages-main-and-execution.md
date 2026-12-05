# Packages, main, and program execution

**Track:** GO  
**Lesson:** 02  
**Goal:** Understand how Go source files form packages and how an executable starts.

## Why this matters
Every Go source file belongs to a package. An executable program uses `package main` and starts at `func main()`. Package names define compilation boundaries; a directory normally forms one package.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Every Go source file belongs to a package. An executable program uses `package main` and starts at `func main()`. Package names define compilation boundaries; a directory normally forms one package.

## Trace before running
Trace a tiny program with `package main`, an imported `fmt`, and a `main` function. Predict what happens if the package is renamed to `utilities`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Create a minimal executable with a `main` function that calls a second function in the same package. Keep imports minimal and run `gofmt`.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: place two files in the same directory but give them different package declarations. Read the compiler error and explain the package rule.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What makes a Go package executable? Where does execution begin?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain the relationship between a directory, package declaration, and `main`.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
