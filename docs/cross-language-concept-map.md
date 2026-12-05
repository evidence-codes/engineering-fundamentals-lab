# Cross-language Engineering Concept Map

This document connects TypeScript, Go, Rust, and NestJS around shared engineering problems. It is a guide for curriculum authors and AI coding agents, not a claim that language features are interchangeable.

## How to use this map

Teach a concept first in the language currently being studied. Once the learner has a working mental model, compare how another language expresses the same problem.

For each comparison, ask:
1. What engineering problem is shared?
2. What abstraction does each language provide?
3. What does the compiler guarantee?
4. What remains a runtime responsibility?
5. What trade-off or failure mode differs?
6. When would an engineer choose one approach over another?

Never force false equivalences. A comparison is useful only when it clarifies the problem and semantic difference.

## 1. Functions, contracts, and composition

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Function contract | Parameter/return types, overloads, generics | Signatures and multiple return values | Explicit types; ownership in signatures | Providers expose methods; controllers map HTTP routes |
| Composition | Functions, modules, classes, closures | Functions, structs, methods, interfaces, packages | Functions, structs, traits, generics, modules | Modules, providers, controllers, imports/exports |
| Reuse | Generic functions and types | Interfaces and composition | Traits and generics | Providers and module boundaries |

A function signature is a contract, but contracts have different dimensions. Rust signatures communicate borrowing and ownership. Go functions can return a value and an error. TypeScript types do not validate untrusted runtime input. NestJS controller signatures are shaped by HTTP transport and decorators.

**Transfer:** Design a user lookup that can fail. Implement its contract in TypeScript, Go, and Rust. Explain how each represents absence and failure.

## 2. Types, domain modelling, and validation

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Domain data | Interfaces, aliases, unions, generics | Structs and interfaces | Structs, enums, traits | DTOs, domain types, entities, providers |
| Variants | Discriminated unions | Interfaces or tagged structs by convention | Enums with associated data | DTO validation plus domain types |
| Compile-time guarantees | Structural type system; types erased at runtime | Static checks; runtime values still need validation | Strong static checks with ownership/type guarantees | Inherits TypeScript compile-time behaviour |
| Runtime validation | Explicit parser/schema validation | Explicit checks and decoding validation | Parse into types, then validate invariants | Pipes and configured validation mechanisms |

A TypeScript interface does not exist at runtime. A Go struct tag does not by itself validate input. A Rust type can encode strong invariants, but deserializing untrusted data still needs validation. A NestJS DTO needs an actual validation pipeline; a class declaration alone does not reject bad HTTP input.

**Transfer:** Accept a JSON payment payload. Define its shape, validate required fields, reject invalid amounts, and identify static versus runtime guarantees.

## 3. Errors, absence, and failure contracts

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Typical error | Exceptions, rejected promises, result unions | error returned explicitly | Result<T, E> and Option<T> | Domain errors mapped through filters/HTTP exceptions |
| Absence | null, undefined, optional properties, unions | Zero values, comma-ok lookup, pointers or explicit option-like types | Option<T> | Not-found/domain result mapped to HTTP |
| Propagation | throw, try/catch, rejected promises, result handling | Return and wrap errors | ? propagates compatible Result/Option | Throw or return domain outcomes; map at transport boundary |
| Common risk | Unhandled rejection, broad unknown/any, conflating absence/failure | Ignoring errors, losing context | Unwrap/panic instead of modelling failure | Leaking internals or coupling domain to HTTP |

Failure is part of the function contract. Go makes many failures visible in return values. Rust encodes recoverable failure in types. TypeScript supports exception-driven and explicit result-style APIs. NestJS should translate domain failures into stable transport contracts without making the domain depend on HTTP.

**Transfer:** Implement a file lookup that can fail because the file is absent or access is denied. Distinguish absence from operational failure in all three languages.

## 4. Memory, ownership, and data lifetime

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Memory model | Garbage-collected JS heap; object references | Garbage-collected runtime; pointers, slices, maps | Ownership, moves, borrowing, lifetimes, deterministic drop semantics | Node.js runtime plus request/provider lifecycle |
| Mutation | Object references can share mutable state | Pointers, maps, slices can expose shared mutation | Mutable borrowing rules constrain aliasing | Singleton providers can accidentally retain request state |
| Resource lifecycle | GC plus explicit resource cleanup | GC plus explicit close/cancel | Ownership and RAII with Drop; async resource patterns | Provider scope, request lifecycle, DB connections, shutdown hooks |

**Critical non-equivalence:** Rust ownership is not TypeScript variable assignment. Go pointers do not create Rust-style compile-time borrowing rules. Garbage collection does not remove the need to close files, release connections, cancel work, or avoid data races.

**Transfer:** Two requests mutate shared in-memory state. Explain aliasing and concurrency risks, then design a safer ownership or isolation boundary.

## 5. Collections and data structures

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Sequence | Arrays, tuples, readonly arrays | Arrays and slices | Arrays, vectors, slices | TypeScript/JavaScript collections in services |
| Key/value | Record, Map, objects | Maps | HashMap, BTreeMap | Maps and persistence repositories |
| Transformation | map, filter, reduce, iterators | Loops, slices package, explicit transforms | Iterators and collection adapters | Service transformations and query mapping |
| Aliasing | Shared object references | Slices share backing arrays; maps have reference-like behaviour | Ownership and borrowing are explicit | Shared service state needs care |

Data structure choice is not just syntax. Consider complexity, allocation, aliasing, ordering, mutation, and copying.

**Transfer:** Build a frequency counter for words. Compare data structure, mutation, and iteration in TypeScript, Go, and Rust.

## 6. Asynchronous work and concurrency

| Concern | TypeScript / Node.js | Go | Rust | NestJS |
|---|---|---|---|---|
| Primary model | Event loop, promises, async/await; worker threads/runtime facilities where used | Goroutines, channels, mutexes, context | Threads, ownership-safe sharing, futures and executors | Async handlers, queues, events, background work |
| Coordination | Promise combinators, queues, AbortController | Channels, select, mutexes, wait groups, context | Channels, mutexes, Arc, async runtimes such as Tokio | Queue processors, events, provider orchestration |
| Cancellation | AbortSignal where supported; explicit design | Context cancellation | Runtime/task cancellation patterns | Propagate request/job cancellation where supported |
| Common risk | Blocking event loop, unbounded concurrency, forgotten rejection | Goroutine leaks, races, deadlocks, unbounded work | Blocking executor threads, incorrect shared-state design | Unbounded jobs, duplicate processing, missing idempotency |

Async syntax does not mean the same runtime model everywhere. JavaScript promises are not Go goroutines. Rust futures do not execute themselves without an executor. NestJS uses Node.js runtime semantics; it does not replace them.

**Transfer:** Process 1,000 independent jobs with maximum concurrency 10, cancellation, and error collection. Design the approach in Go and Rust, then compare with Node.js.

## 7. Interfaces, abstraction, and dependency injection

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Abstraction | Interfaces, structural types, function types | Implicitly satisfied interfaces | Traits and trait bounds | Provider tokens, classes, factories, injection metadata |
| Dependency direction | Imports and passed parameters | Explicit values and parameters | Generics, trait objects, passed dependencies | Container resolves registered providers |
| Runtime resolution | Usually ordinary JS objects/functions | Usually explicit values; no general built-in DI container | Static/generic dispatch or trait objects | Container resolves providers at runtime |

Dependency injection is a design technique, not a NestJS-only feature. NestJS supplies a container. Go often passes dependencies explicitly. Rust often uses generics or trait objects. TypeScript can use constructor parameters or function composition without a framework container.

**Transfer:** Design a notification service supporting email or SMS. Show how dependencies are supplied in each language and compare testability and runtime complexity.

## 8. Testing and correctness

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Unit tests | Node test runner, Vitest, Jest, etc. | testing, table-driven tests, subtests | Built-in test harness and integration tests | Jest or configured runner with TestingModule |
| Test seams | Function parameters, interfaces, modules | Interfaces and explicit dependencies | Traits/generics and explicit dependencies | Provider overrides and testing module |
| Integration focus | Runtime boundaries, I/O, APIs | HTTP, filesystem, DB, concurrency | Ownership-sensitive APIs, I/O, concurrency | Modules, guards, pipes, DB, HTTP lifecycle |

Teach unit, integration, and end-to-end testing as distinct tools. Hidden tests should assess the exercise contract, not force one implementation unless the lesson is specifically about that implementation.

## 9. HTTP services, persistence, and transactions

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| HTTP server | Node HTTP APIs or frameworks | net/http and ecosystem | HTTP crates/frameworks | Nest HTTP adapter/controllers |
| Request validation | Runtime schema/parser | Explicit decoding and validation | Deserialize then validate | Pipes and DTO validation |
| Persistence | Driver/ORM and explicit transactions | database/sql and drivers | SQL clients/ORMs | Prisma/TypeORM or direct access |
| Transaction concern | DB transaction boundaries and async errors | sql.Tx lifecycle and error handling | Transaction ownership and error propagation | Transaction boundaries across providers/workflows |

Frameworks do not remove distributed systems and database fundamentals. Teach transaction boundaries, idempotency, timeouts, retries, connection pools, and consistency independently of the framework.

## 10. Security and trust boundaries

| Concern | TypeScript | Go | Rust | NestJS |
|---|---|---|---|---|
| Untrusted input | Runtime validation required | Decode and validate | Parse into types, validate invariants | Guards, pipes, DTO validation |
| Authorization | Explicit policy checks | Explicit policy checks | Explicit policy checks | Guards and policy providers |
| Secrets | Runtime config; never client bundles | Environment/secret providers | Environment/secret providers | Config module and secret management |
| Resource abuse | Rate limits, bounded work, output limits | Same plus goroutine/resource control | Same plus memory/process control | Guards, rate limiters, queues |

Security is cross-cutting, not one isolated lesson. Use threat models and adversarial tests in capstones.

## Recurring transfer exercises

Use these after individual concepts have been taught:
1. Validation: accept a registration payload and reject invalid values.
2. Error contract: fetch a resource that may be absent, inaccessible, or unavailable.
3. Collection semantics: count and group events with deterministic output.
4. Resource lifetime: open, consume, and close a file/stream correctly.
5. Concurrency: process bounded jobs with cancellation and error aggregation.
6. Dependency inversion: implement a notification sender behind an abstraction.
7. Testing: cover happy paths, boundaries, and failure behaviour.
8. HTTP service: implement an endpoint with validation, persistence, and stable errors.
9. Reliability: add timeout, retry, idempotency, and graceful shutdown.
10. Security: demonstrate and fix an authorization or tenant-isolation defect.

## Authoring rules for comparisons

- Explain each language on its own terms before comparing.
- State where a comparison is approximate.
- Do not imply syntax similarity means semantic equivalence.
- Include concrete code when the comparison is central.
- Explain compile-time versus runtime guarantees.
- Include trade-offs and failure modes, not only feature lists.
- Use official documentation for language-specific details.
- Do not overload beginner lessons with four-language comparisons. Use short connection notes and later transfer exercises.
