# TypeScript curriculum

**Target:** approximately 35 lessons. Begin with a diagnostic: write a typed function, model a nested object, narrow a union, write a generic helper, and explain the compiler's inference. Skip material already mastered, but do not skip the reasoning checks.

## Unit 1 — TypeScript foundations
1. What TypeScript checks and what it does not
2. Setup, compiler options, and type checking
3. Primitive types, inference, and annotations
4. `null`, `undefined`, and strict null checks
5. Arrays, tuples, and readonly data
6. Objects, optional properties, and excess-property checks
7. Functions, parameters, return types, and overloads

## Unit 2 — Modelling and narrowing
8. Union and intersection types
9. Literal types and discriminated unions
10. Narrowing with `typeof`, `in`, and equality
11. User-defined type guards and assertion functions
12. Interfaces and type aliases
13. Enums and alternatives using literal unions
14. Structural typing and assignability

## Unit 3 — Reusable type design
15. Generics and type parameters
16. Generic constraints and `keyof`
17. Generic functions and reusable containers
18. Utility types: `Partial`, `Pick`, `Omit`, `Record`, and `ReturnType`
19. Mapped types
20. Conditional types and `infer`
21. Template literal types
22. Variance and practical assignability reasoning

## Unit 4 — Runtime and application TypeScript
23. Classes, access modifiers, and readonly fields
24. Abstract classes and composition
25. Modules, imports, and project structure
26. Promises and async functions
27. Error modelling and safe catch handling
28. Node.js types and runtime boundaries
29. Runtime validation versus compile-time types
30. API contracts and typed DTOs

## Unit 5 — Engineering quality
31. Testing typed code
32. Compiler diagnostics and debugging type errors
33. Declaration files and library boundaries
34. Designing a small typed SDK
35. Capstone: implement, test, document, and explain the SDK

## Completion standard
You should be able to model a domain without falling back to `any`, narrow unknown input safely, design reusable generic functions, distinguish compile-time checks from runtime validation, and explain why a type is or is not assignable.
