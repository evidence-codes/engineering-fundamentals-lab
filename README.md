# Engineering Fundamentals Lab

A browser-first engineering learning environment combining written lessons, a Monaco-powered coding IDE, progressive hints, and isolated test execution. The objective is independent problem-solving and production engineering fluency across TypeScript, Go, Rust, and NestJS.

> **Status:** early prototype. The browser IDE and execution-service scaffold are included, along with the written track outlines and learning methodology. Only one starter exercise per track is currently wired into the IDE; the full lesson-by-lesson exercise bank and account/progress features remain to be implemented.

## Product principles

- **Browser-based editor first:** Monaco Editor runs inside the web application. This project does not require VS Code or a VS Code extension.
- **Independent reasoning:** attempt, predict, implement, test, debug, and explain before consulting a reference solution.
- **Progressive assistance:** hints move from concept-level guidance to implementation clues. Solutions should not be the first response to a learner's difficulty.
- **Evidence of mastery:** measure independent solve rate and delayed recall, not just lesson completion.
- **Execution isolation:** untrusted learner code must run outside the web process in a restricted environment.

## Learning material

Start at [docs/README.md](docs/README.md). The first complete lesson for each track is available in [the day-by-day lesson index](docs/lessons/README.md), and each track in the browser IDE links directly to its matching lesson. Recommended sequence:

1. [TypeScript](docs/learning-path/typescript.md)
2. [Go](docs/learning-path/go.md)
3. [Rust](docs/learning-path/rust.md)
4. [NestJS](docs/learning-path/nestjs.md)

Read the [learning philosophy](docs/methodology/learning-philosophy.md), [sequence overview](docs/learning-path/overview.md), and [lesson template](docs/lesson-template.md) before adding lessons.

## Architecture

- `apps/web`: Next.js application, learning IDE, curriculum metadata, and API route.
- `apps/runner`: Fastify execution service that creates temporary workspaces and runs language-specific Docker images.
- `docs`: written curriculum, methodology, and lesson authoring structure.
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

## Security boundary

This is a development prototype, not a production-secure public code execution service. The runner invokes the Docker daemon and therefore has powerful host-level capabilities. The per-execution containers are restricted, but the runner itself must be isolated on a dedicated machine or VM before accepting untrusted public submissions. Production deployment requires a hardened runner host, authenticated web-to-runner requests, quotas, concurrency limits, immutable test harnesses, audit logs, cleanup monitoring, and adversarial security review.

## Current exercise coverage

- Go: hidden Go tests compile and execute the submitted function.
- Rust: hidden Rust unit tests compile and execute with `rustc --test`.
- TypeScript: hidden Node test-runner tests execute with `tsx`.
- NestJS: initial provider exercise tests instantiate the submitted service class using `tsx`.

The first set of exercises is intentionally small. Accounts, saved progress, spaced repetition, lesson authoring, a browser terminal, and the complete exercise bank are future implementation milestones.
