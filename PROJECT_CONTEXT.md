# Engineering Fundamentals Lab — Project Context

> Canonical product and learner context. Read this before changing curriculum, lessons, assessments, IDE behaviour, or runner architecture.

## Mission

This platform exists to help an experienced, practical software developer rebuild deep engineering understanding and independent problem-solving ability.

The learner can already build applications and backend systems. The problem is not lack of exposure to frameworks or syntax. It is the risk of becoming dependent on AI coding tools to reason through unfamiliar problems, design implementations, diagnose failures, and make engineering decisions.

The outcome is not “finish 170 tutorials.” The outcome is a developer who can independently:
- Understand a problem and state constraints before coding.
- Decompose problems into data, behaviour, invariants, and failure cases.
- Select appropriate language features and data structures.
- Implement without relying on generated code.
- Read compiler diagnostics, runtime errors, and test failures.
- Debug from evidence rather than guess.
- Explain why a design works, where it fails, and its trade-offs.
- Transfer concepts between languages while recognizing semantic differences.
- Build, test, operate, and maintain production-quality software.

The curriculum succeeds only when the learner can demonstrate these abilities without AI assistance.

## Learner profile and starting assumptions

The intended learner has practical full-stack/backend experience with JavaScript/TypeScript, Node.js, React, Next.js, Express, NestJS, databases, and deployment tooling.

- **TypeScript:** can build applications, but wants stronger independent reasoning about the type system, runtime boundaries, architecture, and implementation details.
- **Go:** has some exposure; needs a structured progression from language fundamentals to production backend systems.
- **Rust:** beginner; must build a correct mental model of ownership, borrowing, lifetimes, errors, and memory before advanced async/system topics.
- **NestJS:** practical backend familiarity exists, but the goal is to understand framework mechanisms, request lifecycle, dependency injection, security, persistence, and production architecture—not merely generate CRUD endpoints.

Practical familiarity is not proof of conceptual mastery. Use diagnostic exercises and evidence to decide whether material is mastered.

The primary sequence is **TypeScript → Go → Rust → NestJS**:
1. TypeScript strengthens explicit modelling and type-system reasoning while building on JavaScript experience.
2. Go introduces a different approach to errors, composition, interfaces, concurrency, and service engineering.
3. Rust deepens reasoning about ownership, borrowing, lifetimes, memory, and safe concurrency.
4. NestJS applies TypeScript foundations to framework architecture and production backend design.

Keep one primary track at a time to reduce context switching. Revisit earlier tracks for purposeful comparisons.

## Why these four tracks belong together

These are four lenses on common engineering problems:
- TypeScript: expressive application types and JavaScript runtime boundaries.
- Go: simple composition, explicit errors, standard-library-driven services, and concurrency.
- Rust: ownership, memory safety, explicit errors, and systems-level control.
- NestJS: a structured application framework built on TypeScript, with dependency injection and a defined request lifecycle.

Teach concepts in their native context, then compare them. See [Cross-language Concept Map](docs/cross-language-concept-map.md).

## Learning philosophy

### Productive struggle
Encourage an independent attempt for approximately 15–25 minutes, adjusted for difficulty. Ask the learner to predict behaviour and outline an approach before revealing hints. Do not punish struggle; make it structured and observable.

### Progressive assistance
Release hints one at a time:
1. **Concept hint:** points to the relevant idea, not the implementation.
2. **Approach hint:** suggests a decomposition or sequence of steps.
3. **Mechanism hint:** identifies a relevant language feature, API, or diagnostic.
4. **Reference solution:** available after a genuine attempt and review of feedback.

Never make the full solution the default response to a failed test. Do not leak hidden tests or expected implementation details.

### Active recall and spaced retrieval
Every lesson includes questions answered without looking at the text. Revisit important concepts after a delay, such as the next day and about one week later. Correct answers immediately after reading are not proof of durable understanding.

### Explain-back
The learner explains the concept in their own words, using an example and identifying at least one limitation or trade-off.

### Evidence over completion badges
Track first-attempt success, independent solve rate, hint level, failed attempts, debugging reasoning, explain-back quality, delayed retrieval, and transfer performance. Do not equate opening a lesson, reading text, or passing one test with mastery.

## Required lesson anatomy

A complete lesson is a coherent teaching unit, not a repeated template filled with generic text. Include as appropriate:
1. Title, track, position, prerequisites, and estimated effort.
2. A precise problem or motivating engineering context.
3. Demonstrable learning outcomes.
4. Diagnostic/active-recall prompt.
5. Accurate concept explanation.
6. Worked example with line-by-line reasoning.
7. Trace-before-running prediction.
8. Common misconceptions and why they are tempting.
9. Guided practice with gradually reduced scaffolding.
10. Independent browser IDE exercise.
11. Meaningful hidden tests, including normal and edge cases.
12. Realistic debugging challenge.
13. Progressive hints without early solution leakage.
14. Reference solution with explanation, trade-offs, and alternatives.
15. Explain-back prompts.
16. Delayed retrieval prompts.
17. Evidence-based completion criteria.
18. Cross-language connection where it clarifies the concept.

Adapt the structure to the topic. Do not repeat filler as a substitute for teaching.

## Teaching quality bar

A lesson is not ready merely because it has headings and an exercise. Verify:
- Technical statements are accurate and qualified.
- Explanations teach mental models, not just syntax.
- Examples are complete, idiomatic, and internally consistent.
- Compiler/runtime behaviour is correctly explained.
- Edge cases and misconceptions are addressed.
- Exercises assess stated outcomes.
- Tests cover behaviour, boundaries, and failure modes.
- Hints help without giving away the solution.
- Reference solutions are correct and explained.
- Learners must reason, predict, implement, debug, and explain.
- Difficulty matches prerequisites.
- Version-sensitive claims and sources are identified.

Use official documentation as the primary technical reference. Supplement with respected books/courses. Do not copy copyrighted lesson text or exercises; write original explanations and examples.

## AI use policy

AI is a tutor and reviewer, not the learner's substitute. The assistance ladder is: independent attempt; concept hint; approach hint; mechanism/API hint; reference solution after attempt and feedback review.

Do not add AI auto-completion that silently writes exercise solutions. If AI help is added, constrain it to Socratic questioning and progressive hints, make it opt-in, and log assistance transparently.

## Product requirements

- Browser-first Monaco editor. VS Code is not required.
- Written lessons and exercises connect through stable IDs.
- Every published exercise has a real runner harness and tests.
- Compiler output and test feedback are genuine, not simulated.
- Learners can reset code and inspect starter files.
- Hints are progressive; reference solutions are gated by an attempt.
- Persist progress locally first, with a migration path to accounts/server persistence.
- Lesson content, exercise metadata, and runner harnesses have a clear source of truth.
- No inert controls or fake progress states.
- Desktop browser is the primary coding environment; mobile should remain usable.

## Runner safety

Submitted code is untrusted. Never execute it in the web process. Use isolated execution, non-root processes, no network by default, strict CPU/memory/process/time/output limits, safe workspace permissions and cleanup, validated exercise IDs, immutable server-owned test harnesses, authenticated web-to-runner calls, concurrency limits, abuse controls, and auditability.

A Docker-capable runner is privileged infrastructure. Do not expose it directly to the public internet. A local prototype is not a production-secure public execution service.

## Definition of done

- **Written:** teaching quality bar passed.
- **IDE-connected:** selectable in the browser IDE, editable, submittable, and linked to the written lesson.
- **Runner-verified:** correct submission passes, deliberately incorrect submission fails, edge cases are tested, compiler/runtime feedback works, and timeout/invalid-input behaviour is tested.
- **Track complete:** all planned lessons written, all exercises connected, runner tests pass, and capstone meets its standard.
- **Daily-learning ready:** learner can start at the recommended lesson, study, solve a real browser IDE exercise, receive genuine feedback, and record progress without broken controls or manual setup.

## Inspiration and references

The day-by-day progression of [Asabeneh's 30 Days of JavaScript](https://github.com/Asabeneh/30-Days-Of-JavaScript) is a structural inspiration because the learner previously used this style. Do not copy its prose or exercises.

Primary technical references:
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [TypeScript TSConfig Reference](https://www.typescriptlang.org/tsconfig/)
- [Go Documentation](https://go.dev/doc/)
- [A Tour of Go](https://go.dev/tour/)
- [Effective Go](https://go.dev/doc/effective_go)
- [Go Blog](https://go.dev/blog/)
- [The Rust Book](https://doc.rust-lang.org/book/)
- [Rust By Example](https://doc.rust-lang.org/rust-by-example/)
- [Rust Standard Library](https://doc.rust-lang.org/std/)
- [The Rustonomicon](https://doc.rust-lang.org/nomicon/) — advanced unsafe Rust reference, not beginner material.
- [NestJS Documentation](https://docs.nestjs.com/)
- [Node.js Documentation](https://nodejs.org/docs/latest/api/)
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)

Prefer current official documentation and note version-sensitive behaviour. Verify claims against official docs rather than relying on AI-generated explanations.

## Instructions to AI coding agents

Before changing anything:
1. Read this file, [Curriculum Architecture](docs/curriculum-architecture.md), and [Cross-language Concept Map](docs/cross-language-concept-map.md).
2. Inspect the repository and tests; do not assume the README perfectly reflects current implementation.
3. Preserve the educational purpose and useful existing work.
4. Do not mark planned content complete.
5. Implement in small stages and run actual checks.
6. Report changes, passed checks, failures, and remaining work.
7. Never claim an unverified build, test, deployment, or security property.
8. Raise conflicts between technical choices and the learning mission instead of silently changing the mission.
