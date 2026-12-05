# Go curriculum

**Target:** approximately 45 lessons. Emphasise the language's straightforward syntax, explicit errors, composition, standard library, concurrency primitives, and operational behaviour.

## Unit 1 — Language foundations
1. Go's design goals, toolchain, and project layout
2. Packages, `main`, and program execution
3. Variables, constants, and short declarations
4. Built-in types and zero values
5. Operators and conversions
6. Conditions and switch statements
7. Loops and control flow
8. Functions and multiple return values
9. Scope, shadowing, and lifetime
10. Pointers and mutation

## Unit 2 — Data and composition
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

## Unit 3 — Standard library and errors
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

## Unit 4 — Concurrency
31. Goroutines and scheduling model
32. Channels and communication
33. Buffered channels and channel direction
34. Select and timeout patterns
35. Mutexes, atomics, and shared state
36. Wait groups and worker pools
37. Context cancellation and graceful shutdown
38. Race detection and concurrency testing

## Unit 5 — Production systems
39. REST API design and middleware
40. PostgreSQL access and transaction boundaries
41. Background jobs and retry policies
42. Caching and external messaging
43. Profiling, memory, and CPU analysis
44. Reliability, observability, and deployment
45. Capstone: durable job-processing service

## Completion standard
Build a service with clear package boundaries, explicit errors, tests, cancellation, graceful shutdown, bounded concurrency, persistence, and operational visibility. Explain data ownership and concurrency safety in your implementation.
