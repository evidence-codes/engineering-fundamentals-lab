# Engineering Fundamentals Lab

A browser-first engineering learning environment combining written lessons, a Monaco-powered coding IDE, progressive hints, and isolated test execution. Its objective is independent problem-solving and production engineering fluency across TypeScript, Go, Rust, and NestJS.

> **Status:** early prototype. See the implementation status below; roadmap entries and draft lessons are not represented as completed.

## Start here: project source of truth

- [Project context and learning mission](PROJECT_CONTEXT.md)
- [Curriculum architecture and 170-lesson sequence](docs/curriculum-architecture.md)
- [Cross-language engineering concept map](docs/cross-language-concept-map.md)
- [Written lesson index](docs/lessons/README.md)
- [Learning philosophy](docs/methodology/learning-philosophy.md)
- [Lesson template](docs/lesson-template.md)

AI coding agents must read the three canonical context documents before changing curriculum or architecture.

## Learning sequence

1. [TypeScript](docs/learning-path/typescript.md) — 35 planned lessons; typed SDK capstone.
2. [Go](docs/learning-path/go.md) — 45 planned lessons; durable job-processing service capstone.
3. [Rust](docs/learning-path/rust.md) — 50 planned lessons; constrained task-runner capstone.
4. [NestJS](docs/learning-path/nestjs.md) — 40 planned lessons; multi-tenant API capstone.

The four tracks are deliberately connected through shared engineering concepts. See the cross-language concept map rather than treating them as four disconnected tutorials.

## Product principles

- **Browser IDE first:** Monaco runs inside the web application. VS Code is not required.
- **Independent reasoning:** attempt, predict, implement, test, debug, and explain before consulting a reference solution.
- **Progressive assistance:** concept hint, approach hint, mechanism/API hint, then reference solution after an attempt.
- **Evidence of mastery:** measure independent solve rate and delayed retrieval, not just lesson completion.
- **Real execution:** compiler output and test feedback must come from the runner, never simulated frontend results.
- **Execution isolation:** untrusted learner code must run outside the web process in a restricted environment.

## Architecture

- `apps/web`: Next.js application, learning IDE, curriculum metadata, and API route.
- `apps/runner`: Fastify execution service that creates temporary workspaces and runs language-specific Docker images.
- `docs`: written curriculum, methodology, and lesson authoring standards.
- `exercises`: track-specific exercise plans and authoring guidance.

## Run locally

Requirements: Node.js 22+, Docker Engine, and Docker images built for Go, Rust, and Node/TypeScript.

1. Install web dependencies from the repository root:

```bash
npm install
```

2. Install runner dependencies:

```bash
cd apps/runner && npm install && cd ../..
```

3. Build execution images:

```bash
docker build -f apps/runner/Dockerfile.go -t efl-go-runner:dev .
docker build -f apps/runner/Dockerfile.rust -t efl-rust-runner:dev .
docker build -f apps/runner/Dockerfile.node -t efl-node-runner:dev .
```

4. Start the runner in one terminal:

```bash
cd apps/runner && npm run dev
```

5. Start the web application in another terminal:

```bash
npm run dev
```

Open `http://localhost:3000`.

The runner is intentionally run as a host process in this development setup so Docker can bind-mount temporary exercise directories. Do not expose it directly to the public internet.

## Current implementation status

The curriculum roadmap contains 170 planned lessons. A roadmap entry is not a completed lesson. The lesson index records authored written material. At present, only the first exercise per track is wired to the browser IDE; the later authored lessons still need selectable IDE exercises and runner harnesses. Full end-to-end build and runner verification have not yet been established.

Use explicit release states: outlined, draft, reviewed, IDE-connected, runner-verified, published. Do not claim a lesson is published until all required checks pass.

## Security boundary

This is a development prototype, not a production-secure public code execution service. The runner invokes the Docker daemon and therefore has powerful host-level capabilities. The per-execution containers are restricted, but the runner itself must be isolated on a dedicated machine or VM before accepting untrusted public submissions. Production deployment requires a hardened runner host, authenticated web-to-runner requests, quotas, concurrency limits, immutable test harnesses, audit logs, cleanup monitoring, and adversarial security review.
