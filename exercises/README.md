# Exercise authoring

Each exercise should have a stable ID matching the IDE curriculum, a learner-facing prompt, starter code, public examples, hidden tests, progressive hints, and a reference solution stored separately from the browser bundle. Never expose hidden tests or reference solutions to untrusted clients.

The current first exercises are defined in `apps/web/lib/curriculum.ts` and their execution harnesses are in `apps/runner/src/server.ts`. Language-specific folders are reserved for the expanded lesson sequence and test fixtures.
