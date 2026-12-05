# NestJS architecture and request lifecycle

**Track:** NESTJS  
**Lesson:** 02  
**Goal:** Trace a request through the Nest application and understand the role of bootstrap.

## Why this matters
Nest applications are composed from modules, controllers, and providers. A request typically passes through middleware, guards, interceptors, pipes, the controller/handler, and exception handling. Bootstrap configures the application and starts the HTTP adapter.

## Learning outcomes
By the end, you should be able to:
- Explain the core concept without reading the lesson.
- Predict how the language or framework behaves before running code.
- Implement the practice task and justify the design choices.

## Active recall
Before reading further, write down what you already know about this topic. Do not search for the answer yet.

## Core concept
Nest applications are composed from modules, controllers, and providers. A request typically passes through middleware, guards, interceptors, pipes, the controller/handler, and exception handling. Bootstrap configures the application and starts the HTTP adapter.

## Trace before running
Draw the path of a request that uses middleware, an authentication guard, a validation pipe, a controller, and an interceptor. Identify which layer should reject an unauthenticated request.

Write your prediction first. Then verify it with a tiny program or the browser IDE when the corresponding exercise is available. Record what surprised you.

## Guided practice
Create a minimal Nest application bootstrap using `NestFactory.create(AppModule)` and listen on a configured port. Explain what AppModule makes available.

Work in small steps. Run the compiler or tests after your first attempt, not before thinking through the expected behaviour.

## Debugging challenge
Debug: place authorization logic in a response-mapping interceptor. Explain why a guard is a better fit.

Do not immediately reveal a solution. Identify the incorrect assumption, read the diagnostic, make one change, and rerun.

## Retrieval challenge
Name the main request lifecycle stages and their responsibilities.

Close the lesson and answer from memory. Revisit this question tomorrow and again in one week.

## Explain-back
Explain the difference between application composition and request handling.

Explain it aloud in your own words, then write a short explanation as if teaching another engineer. Include one example and one limitation.

## Completion check
- [ ] I made a genuine first attempt without AI-generated code.
- [ ] I can explain the concept without reading the lesson.
- [ ] I completed the practice and debugging tasks.
- [ ] I can identify one mistake I made and why it was wrong.
- [ ] I scheduled a delayed retrieval attempt.

**Reference solutions should only be consulted after an independent attempt and a review of the compiler/test feedback.**
