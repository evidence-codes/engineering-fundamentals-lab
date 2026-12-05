# Modules and feature boundaries

**Track:** NESTJS  
**Lesson:** 04  
**Goal:** Organize a Nest application around cohesive feature modules and explicit exports.

## Why this matters
A module groups related controllers and providers. Providers are private to their module unless exported; another module consumes them by importing the owning module. This creates explicit dependency boundaries.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
A module groups related controllers and providers. Providers are private to their module unless exported; another module consumes them by importing the owning module. This creates explicit dependency boundaries.

## Trace before running
Given UsersModule and BillingModule, decide which provider should be exported and which module should import it. Avoid exporting every provider by default.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Create a `NotificationsModule` that declares `NotificationsService`, exports it, and can be imported by another feature module.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: inject a provider from another module without importing that module. Explain the dependency visibility rule.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What is the purpose of a module's `imports`, `providers`, `controllers`, and `exports` arrays?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain how module boundaries help prevent an application from becoming one large service.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
