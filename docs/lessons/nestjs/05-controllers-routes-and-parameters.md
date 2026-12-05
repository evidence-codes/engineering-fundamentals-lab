# Controllers, routes, and route parameters

**Track:** NESTJS  
**Lesson:** 05  
**Goal:** Map HTTP routes to controller methods and keep transport concerns out of domain logic.

## Why this matters
Controllers handle incoming requests and return responses. Decorators define route paths and HTTP methods; parameter decorators extract route, query, and body data. Business rules belong in providers/services rather than controllers.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Controllers handle incoming requests and return responses. Decorators define route paths and HTTP methods; parameter decorators extract route, query, and body data. Business rules belong in providers/services rather than controllers.

## Trace before running
Map `GET /users/:id?include=teams=true` to a controller method. Identify which values come from `@Param`, `@Query`, and `@Body`.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Implement a controller with `GET /health` and `GET /users/:id`. Delegate lookup to an injected service instead of embedding persistence logic in the controller.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: put database queries and authorization policy directly in a controller method. Refactor responsibilities into a provider and guard.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
What is the difference between a route parameter and a query parameter?

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain why a thin controller is easier to test.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
