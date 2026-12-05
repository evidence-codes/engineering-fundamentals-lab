# CLI, bootstrap, and configuration

**Track:** NESTJS  
**Lesson:** 03  
**Goal:** Understand how a Nest app starts and how environment configuration enters the system.

## Why this matters
The Nest CLI scaffolds a project, but generated files are only conventions. `main.ts` creates the application. Configuration should be validated and centralized; secrets should come from the runtime environment, not committed source files.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
The Nest CLI scaffolds a project, but generated files are only conventions. `main.ts` creates the application. Configuration should be validated and centralized; secrets should come from the runtime environment, not committed source files.

## Trace before running
Trace startup from `main.ts` to `AppModule` to `listen`. Identify where global pipes and filters are registered.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Configure a global validation pipe and a configurable port. Keep environment parsing in one place and provide a safe local default.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: read `process.env.PORT` as if it were always a number. Explain why environment values need parsing and validation.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What does `NestFactory.create` return? Why should configuration be centralized?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why a committed `.env` file containing production secrets is unsafe.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
