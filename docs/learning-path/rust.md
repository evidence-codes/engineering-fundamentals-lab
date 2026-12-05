# Rust curriculum

**Target:** approximately 50 lessons. The progression prioritises ownership and borrowing before async or complex abstractions. Work slowly enough to explain compiler feedback rather than memorising fixes.

## Unit 1 — Syntax and core types
1. Rust goals, toolchain, Cargo, and project structure
2. Variables, mutability, and shadowing
3. Scalar and compound types
4. Functions and expressions
5. Control flow and loops
6. Ownership: values and moves
7. Clone, Copy, and stack versus heap intuition
8. Borrowing and references
9. Mutable references and aliasing rules
10. Slices and string slices

## Unit 2 — Modelling data
11. Structs and methods
12. Enums and pattern matching
13. `Option` and handling absence
14. `Result` and recoverable errors
15. Destructuring and match ergonomics
16. Collections: vectors, hash maps, and strings
17. Iterators and collection pipelines
18. Modules, visibility, and crates
19. Generics
20. Traits and trait bounds
21. Lifetimes and reference validity

## Unit 3 — Robust Rust
22. Error propagation with `?`
23. Custom error types
24. Testing and documentation tests
25. Closures and capturing
26. Smart pointers: `Box`, `Rc`, and `Arc`
27. Interior mutability with `Cell` and `RefCell`
28. Threads and message passing
29. Mutexes and shared state
30. Send and Sync

## Unit 4 — Async and systems interfaces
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

## Unit 5 — Performance and safe systems work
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

## Completion standard
You should be able to explain ownership, borrowing, lifetimes, error propagation, and thread-safety constraints; use async deliberately; and identify the safety contract around any unsafe or foreign-function boundary.
