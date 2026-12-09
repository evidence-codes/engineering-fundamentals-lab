# Curriculum Architecture

This document defines sequence, scope, progression, and completion standards for the four tracks. It is subordinate to [Project Context](../PROJECT_CONTEXT.md) and works with the [Cross-language Concept Map](cross-language-concept-map.md).

## Overall progression

| Track | Planned lessons | Role | Capstone |
|---|---:|---|---|
| TypeScript | 35 | Explicit modelling, type-system reasoning, runtime boundaries, async application code | Typed SDK |
| Go | 45 + lesson 0 | Language fundamentals, explicit errors, standard library, concurrency, backend systems | Durable job-processing HTTP service |
| Rust | 50 | Ownership, borrowing, lifetimes, safe systems programming, async and performance | Constrained task runner |
| NestJS | 40 | Framework internals, dependency injection, API architecture, persistence, security and operations | Multi-tenant production API |
| **Total** | **170** | | |

These are planning targets, not proof that lessons exist. Count a lesson only when it meets the definition of complete in Project Context.

## Track order and rationale

1. **TypeScript:** build on practical JavaScript/TypeScript experience. Strengthen reasoning about types, assignability, inference, narrowing, generics, async behaviour, runtime validation, and tests. Use API contracts, SDKs, configuration, error boundaries, and tests.
2. **Go:** introduce explicit error values, simple interfaces, composition, standard-library-first design, goroutines, channels, context cancellation, and operational service concerns. Compare with TypeScript only where it clarifies a real trade-off.
3. **Rust:** proceed deliberately. Ownership, moves, borrowing, references, slices, lifetimes, and error handling must be solid before async runtimes or complex abstractions. Teach the safety rule behind compiler diagnostics.
4. **NestJS:** apply TypeScript foundations to framework architecture. Teach module boundaries, dependency injection, request lifecycle, validation, authentication, authorization, transaction boundaries, testing, observability, and tenant isolation. Avoid decorator memorisation and CRUD-only exercises.

## TypeScript — 35 lessons

### Unit 1: Language and compiler foundations (1–7)
1. Typed functions and contracts
2. Compiler options and strictness
3. Primitive types, inference, and annotations
4. Null, undefined, and strict null checks
5. Arrays, tuples, and readonly data
6. Objects, optional properties, and excess-property checks
7. Functions, parameters, return types, and overloads

### Unit 2: Modelling and narrowing (8–14)
8. Union and intersection types
9. Literal types and discriminated unions
10. Narrowing with typeof, in, and equality
11. User-defined type guards and assertion functions
12. Interfaces and type aliases
13. Enums and alternatives using literal unions
14. Structural typing and assignability

### Unit 3: Reusable type design (15–22)
15. Generics and type parameters
16. Generic constraints and keyof
17. Generic functions and reusable containers
18. Utility types: Partial, Pick, Omit, Record, and ReturnType
19. Mapped types
20. Conditional types and infer
21. Template literal types
22. Variance and practical assignability reasoning

### Unit 4: Runtime and application TypeScript (23–30)
23. Classes, access modifiers, and readonly fields
24. Abstract classes and composition
25. Modules, imports, and project structure
26. Promises and async functions
27. Error modelling and safe catch handling
28. Node.js types and runtime boundaries
29. Runtime validation versus compile-time types
30. API contracts and typed DTOs

### Unit 5: Engineering quality and capstone (31–35)
31. Testing typed code
32. Compiler diagnostics and debugging type errors
33. Declaration files and library boundaries
34. Designing a small typed SDK
35. Capstone: implement, test, document, and explain the SDK

**Capstone standard:** a typed client library with clear public types, safe input/output boundaries, predictable error behaviour, tests, documentation, and examples. Explain where static types end and runtime validation begins.

## Go — 45 lessons (plus lesson 0)

Lesson 0 is an orientation phrasebook for developers arriving from TypeScript: it translates every piece of Go syntax that lessons 1–2 use, so no lesson relies on syntax it has not yet explained. Later lessons still explain each construct in depth when it is their topic.

### Unit 1: Language foundations (0–10)
0. Reading Go code
1. Functions, multiple returns, and errors
2. Packages, main, and program execution
3. Variables, constants, and short declarations
4. Built-in types and zero values
5. Operators and conversions
6. Conditions and switch statements
7. Loops and control flow
8. Function values and closures
9. Scope, shadowing, and lifetime
10. Pointers and mutation

### Unit 2: Data and composition (11–20)
11. Arrays and slices
12. Slice length, capacity, and append behaviour
13. Maps and safe lookup
14. Strings, bytes, and runes
15. Structs and struct literals
16. Methods and pointer receivers
17. Interfaces and implicit implementation
18. Composition and embedding
19. Packages, modules, and dependency management
20. Generics and type constraints

### Unit 3: Standard library and errors (21–30)
21. Errors as values
22. Wrapping and inspecting errors
23. File I/O and filesystem operations
24. JSON encoding and decoding
25. Time, formatting, and environment configuration
26. HTTP clients and servers
27. Context and request cancellation
28. Testing, table-driven tests, and subtests
29. Benchmarks and examples
30. Logging and structured diagnostics

### Unit 4: Concurrency (31–38)
31. Goroutines and scheduling model
32. Channels and communication
33. Buffered channels and channel direction
34. Select and timeout patterns
35. Mutexes, atomics, and shared state
36. Wait groups and worker pools
37. Context cancellation and graceful shutdown
38. Race detection and concurrency testing

### Unit 5: Production systems and capstone (39–45)
39. REST API design and middleware
40. PostgreSQL access and transaction boundaries
41. Background jobs and retry policies
42. Caching and external messaging
43. Profiling, memory, and CPU analysis
44. Reliability, observability, and deployment
45. Capstone: durable job-processing service

**Capstone standard:** clear package boundaries, explicit errors, persistence, bounded concurrency, retries, cancellation, graceful shutdown, tests, and operational visibility.

## Rust — 50 lessons

### Unit 1: Syntax and core types (1–10)
1. Functions, string slices, and owned strings
2. Variables, mutability, and shadowing
3. Scalar and compound types
4. Functions, statements, and expressions
5. Control flow and loops
6. Ownership: values and moves
7. Clone, Copy, and stack versus heap intuition
8. Borrowing and references
9. Mutable references and aliasing rules
10. Slices and string slices

### Unit 2: Modelling data (11–21)
11. Structs and methods
12. Enums and pattern matching
13. Option and handling absence
14. Result and recoverable errors
15. Destructuring and match ergonomics
16. Collections: vectors, hash maps, and strings
17. Iterators and collection pipelines
18. Modules, visibility, and crates
19. Generics
20. Traits and trait bounds
21. Lifetimes and reference validity

### Unit 3: Robust Rust (22–30)
22. Error propagation with ?
23. Custom error types
24. Testing and documentation tests
25. Closures and capturing
26. Smart pointers: Box, Rc, and Arc
27. Interior mutability with Cell and RefCell
28. Threads and message passing
29. Mutexes and shared state
30. Send and Sync

### Unit 4: Async and systems interfaces (31–40)
31. Async/await fundamentals
32. Futures and executors
33. Tokio tasks and runtime
34. Async channels and synchronization
35. Files, paths, and streaming I/O
36. Serialization and JSON
37. HTTP clients and servers
38. Configuration and environment handling
39. Processes and command execution
40. Resource cleanup and RAII

### Unit 5: Performance and safe systems work (41–50)
41. Memory layout and allocation behaviour
42. Lifetimes in API design
43. Avoiding unnecessary clones
44. Benchmarking and profiling
45. Unsafe Rust: what the compiler cannot prove
46. FFI boundaries and safety contracts
47. Concurrency testing and failure handling
48. Observability and operational design
49. Capstone design and threat modelling
50. Capstone: constrained task runner

**Capstone standard:** a constrained task runner with explicit resource ownership, safe process execution, cancellation, bounded concurrency, robust errors, tests, and documented safety boundaries.

## NestJS — 40 lessons

### Unit 1: Framework foundations (1–8)
1. Providers and dependency injection
2. NestJS architecture and request lifecycle
3. CLI, application bootstrap, and configuration
4. Modules and feature boundaries
5. Controllers, routes, and route parameters
6. Services and separation of responsibilities
7. DTOs and request contracts
8. Pipes and validation

### Unit 2: Request lifecycle and security (9–17)
9. Middleware and execution order
10. Guards and authentication boundaries
11. Interceptors and response transformation
12. Exception filters and error contracts
13. Custom decorators and metadata
14. Configuration management and secrets
15. Authentication strategies and JWT
16. Authorization, roles, and permissions
17. Rate limits, CORS, and security headers

### Unit 3: Persistence and integration (18–27)
18. PostgreSQL data modelling
19. Prisma schema and migrations
20. Repository/service boundaries
21. Transactions and isolation
22. Pagination, filtering, and query safety
23. External API clients and timeouts
24. Caching and invalidation
25. Events and domain boundaries
26. Queues and background jobs
27. WebSockets and realtime gateways

### Unit 4: Quality and production (28–40)
28. Unit testing providers
29. Controller and integration testing
30. End-to-end testing
31. Test data and database isolation
32. Structured logging and correlation IDs
33. Metrics and tracing concepts
34. Performance and resource management
35. Graceful shutdown and health checks
36. Docker and deployment configuration
37. API documentation and versioning
38. Multi-tenant isolation patterns
39. Threat modelling and security review
40. Capstone: production-ready multi-tenant API

**Capstone standard:** tested API with explicit module boundaries, validated inputs, authentication and authorization, transaction-safe persistence, robust integrations, observability, and tenant isolation verified by adversarial tests.

## Difficulty progression

Within each track:
1. **Recognition:** identify a construct and predict simple behaviour.
2. **Construction:** implement a small function/module from a clear contract.
3. **Reasoning:** handle edge cases, errors, and competing design choices.
4. **Integration:** combine concepts across modules or runtime boundaries.
5. **Production:** address reliability, security, testing, performance, and operations.
6. **Transfer:** solve a related problem in another language/context.

Do not move a learner forward solely because a trivial happy-path test passed.

## Cross-track sequencing

Use recurring concept threads rather than duplicate courses:
- Functions and contracts: TypeScript → Go → Rust → NestJS providers/controllers.
- Type modelling and validation: TypeScript → Go structs/interfaces → Rust enums/structs → NestJS DTOs/pipes.
- Errors: TypeScript → Go → Rust → NestJS exception mapping.
- Memory and ownership: TypeScript references/runtime → Go pointers/slices → Rust ownership/borrowing → service lifecycle.
- Concurrency: JavaScript async model → Go goroutines/channels → Rust threads/async → NestJS queues and asynchronous workflows.
- Testing: unit tests → table-driven tests → ownership/concurrency tests → NestJS integration/e2e tests.
- Architecture: typed SDK → Go service → Rust task runner → NestJS multi-tenant API.

A comparison follows a usable local mental model. Do not teach beginner Rust ownership by pretending it is the same as TypeScript references.

## Assessment and mastery

Each unit includes retrieval checks, at least one debugging exercise, a multi-step implementation, explain-back, and a transfer prompt when appropriate.

Evaluate capstones on correctness, design reasoning, failure handling, tests, security/reliability, readability, and explanation.

Suggested evidence metrics: independent first-attempt success, hint level, attempts, test coverage of requirements/edge cases, delayed retrieval, explain-back completeness, and transfer performance. Do not invent a single mastery score before validating the scoring model; show underlying evidence.

## Lesson authoring and release states

Each lesson/exercise has an explicit state:
- **Outlined:** roadmap entry only.
- **Draft:** content exists but has not passed review.
- **Reviewed:** technical and pedagogical review completed.
- **IDE connected:** exercise is registered and selectable in the browser IDE.
- **Runner verified:** correct/incorrect submissions and failure handling tested against the actual runner.
- **Published:** all prior requirements met and lesson ready for daily learning.

The UI and README must display these states honestly. Do not count outlined or draft items as completed lessons.
