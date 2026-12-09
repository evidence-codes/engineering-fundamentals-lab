# Engineering Fundamentals Lab

A browser-first engineering learning environment. Written lessons connect to exercises in a Monaco-powered IDE, and learner code is compiled and tested against hidden tests inside isolated, network-less containers. The goal is independent problem-solving and production engineering fluency across **TypeScript → Go → Rust → NestJS**.

No VS Code or local toolchain is needed to learn: everything happens in the browser.

![A Go lesson page](docs/screenshots/go-lesson.png)

![The Go debug exercise in the IDE after a run in the sandbox](docs/screenshots/go-ide-run.png)

## Source of truth

Read these before changing curriculum or architecture:

- [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md) — the learning mission and the non-negotiables.
- [docs/curriculum-architecture.md](docs/curriculum-architecture.md) — the 170-lesson roadmap, lesson anatomy, hint ladder and release states.
- [docs/cross-language-concept-map.md](docs/cross-language-concept-map.md) — concepts that connect the four tracks.

`curriculum/<track>/track.yaml` is **generated** from the architecture document (`node scripts/curriculum/sync-roadmap.mjs`). CI fails if they drift.

## Current status (honest)

| Track | Planned | Written + IDE-connected | Runner-verified | Reviewed / Published |
|---|---|---|---|---|
| TypeScript | 35 | 12 | 12 | 0 |
| Go | 46 (45 + lesson 0) | 13 | 13 | 0 |
| Rust | 50 | 12 | 12 | 0 |
| NestJS | 40 | 12 | 12 | 0 |

Each track page says who the track is written for. The tracks assume you already program in JavaScript or TypeScript; they are not a first programming course. Go starts with lesson 0, *Reading Go code*, a phrasebook that maps every piece of syntax the early lessons use onto its TypeScript equivalent.

The release states are those of the architecture document, and the build computes them, so no person assigns them:

- **Outlined:** the lesson is in the roadmap only.
- **Draft:** the lesson is written; its exercises may not all be connected yet.
- **IDE connected:** every exercise is in the registry.
- **Runner verified:** `npm run verify:exercises` proved that each exercise's reference solution passes and its starter fails, for the exact current content (fingerprints are in `curriculum/verification.json`).
- **Published:** additionally requires `status: reviewed` and `reviewedBy` in the lesson. No lesson has had human review yet, so **nothing is marked Published**.

The UI shows these states on the track, lesson and IDE pages. The numbers in the table above are printed by `npm run curriculum:build` (49 lessons, 103 IDE exercises at the time of writing).

`docs/lessons/` holds earlier short outline notes per lesson. They are kept as topic seeds only; the authoritative lessons live in `curriculum/`.

## What a lesson contains

Each lesson in `curriculum/<track>/<NN-slug>/` follows the anatomy in the architecture document, and the curriculum build enforces it:

- **Before reading:** objectives, prerequisites, and recall-before-reading prompts.
- **Teaching:** why it matters, an explanation, and a worked example with its reasoning.
- **Prediction and practice:**
  - trace-before-running prompts, where the explanation unlocks only after a prediction is written;
  - guided practice;
  - common mistakes and why they are tempting;
  - a cross-language connection where it helps.
- **IDE exercises:** an independent **challenge** and a **debugging** exercise, plus an optional **guided** exercise. Each has:
  - starter code and hidden tests;
  - 3–6 hints on a concept → approach → mechanism ladder;
  - a reference solution with notes on why it works, its trade-offs and alternatives. It unlocks only after a genuine attempt, enforced server-side by a signed attempt token.
- **After the exercises:** explain-back questions and immediate, 1-day, 7-day and 30-day review tasks.

A lesson is **complete** only with evidence: every exercise passed, every trace prediction committed before reveal, and every explain-back question answered. The lesson page shows the evidence: attempts, independent solves, hints opened, solutions viewed and reviews done. There is no invented mastery score.

## Architecture

```
browser ──HTTPS──▶ apps/web (Next.js 15, Monaco)                   ← public
                     │  /api/run: validates input, rate-limits, signs request (HMAC-SHA256)
                     ▼
                   apps/runner (Fastify, 127.0.0.1 only)             ← private, never public
                     │  verifies signature + timestamp, queue + concurrency limit
                     ▼
                   docker run --network=none --read-only --user 10001 …   (one container per run)
                     efl-go-runner · efl-rust-runner · efl-node-runner (TS + real NestJS)
```

- `packages/shared`: the run protocol, request signing and the public curriculum types.
- `scripts/curriculum`: validates `curriculum/` and generates:
  - the public curriculum (no tests, no solutions);
  - the server-only solutions table;
  - the runner registry (starter, harness, hidden tests and limits per exercise ID).
- `apps/runner`: has the exercise registry, sandbox orchestration, and per-language result parsers. The parsers handle `go test -json`, libtest with rustc diagnostics mapped to the learner's lines, and `tsc` with a `node --test` JSON reporter.
- `apps/web`:
  - lesson pages, the IDE workbench (desktop and mobile layouts) and the review queue;
  - local progress in `localStorage` behind a `ProgressStore` interface, so accounts can be added later without changing the components.

## Security boundaries

Learner code is untrusted. Every run:

- runs in a fresh container with `--network=none`, `--read-only` root, `--cap-drop=ALL`, `no-new-privileges`, and a non-root uid 10001;
- has memory with swap disabled (`--memory` = `--memory-swap`), `--pids-limit`, CPU quota, file-size and open-file ulimits, and a wall-clock timeout (`docker kill` on expiry);
- receives its files as a tar stream on stdin. There are no host bind mounts. The only writable location is a 384 MB `/tmp` tmpfs (`nosuid`, `nodev`); it must allow exec so compiled test binaries can run;
- has stdout/stderr capped (head + tail capture) and is killed on output flood;
- is removed after it finishes, including on timeout and error paths. Containers are named and labelled `efl.sandbox=1`.

Inputs and limits:

- Run requests are strictly validated: a known exercise ID, exactly one editable file of the expected name, size limits, and no NUL bytes.
- Hidden tests and harnesses come only from the runner's registry, never from the client.
- The web app rate-limits runs per client. The runner has a concurrency gate, a bounded queue and its own rate limit.

Authentication and exposure:

- Web → runner requests carry an HMAC-SHA256 signature over `timestamp.body` with a 60-second replay window.
- The runner listens on loopback by default. **Never expose the runner, or any host with access to the Docker socket, to the public internet.**

`npm run verify:sandbox` runs adversarial probes against the real sandbox: network and DNS access, writing the root filesystem, uid, docker.sock, an infinite loop, a memory bomb, a fork bomb, an output flood, and leftover containers.

Known limits of this boundary: containers share the host kernel. For a public deployment, run the runner on a dedicated VM and consider gVisor (`--runtime=runsc`) or Firecracker. Add audit logging and monitoring before accepting anonymous traffic.

## Run locally

Requirements: Node.js 22+ and Docker (Docker Desktop on macOS) with the daemon running.

Build the sandbox image for the language you want to practise (`go`, `node` for TypeScript and NestJS, or `rust`). If Docker Hub rate-limits you, set `EFL_BASE_MIRROR=mirror.gcr.io/library`.

```bash
bash scripts/build-images.sh go
```

Start everything in one terminal, then open http://localhost:3000. Ctrl-C stops both services.

```bash
npm run lab
```

`npm run lab` installs dependencies on first run, creates `.env.local` with a fresh `RUNNER_SHARED_SECRET` if there is none, checks that Docker is running and which sandbox images exist, builds the curriculum, and starts the runner and the web app with labelled output (`[runner]`, `[web]`). `npm run lab -- go rust` also builds those images first if they are missing. Exercises in a language whose image is not built report that the sandbox is unavailable rather than failing your code.

To run the two services separately instead (for example in production-like setups), load `.env.local` into each shell and use `npm run runner:dev` and `npm run dev`. The runner must stay on loopback or a private network; only the web app talks to it.

## Verify

```bash
npm run curriculum:check
```

```bash
npm run typecheck && npm test
```

```bash
npm run build
```

Prove every exercise: the reference solution passes and the starter fails. This needs Docker and the images:

```bash
npm run verify:exercises
```

```bash
npm run verify:sandbox
```

Run the browser journey against a running app. It needs Playwright with Chromium:

```bash
BASE_URL=http://localhost:3000 node tests/e2e/ide.e2e.mjs
```

CI (`.github/workflows/ci.yml`) runs two jobs:

- `checks`: curriculum validation, roadmap sync, typecheck, unit tests and the production build.
- `sandbox`: builds the images, runs `verify:exercises` and checks that the committed verification record matches, then runs `verify:sandbox` and the browser journey.

## Authoring a lesson

1. Create `curriculum/<track>/<NN-slug>/lesson.md` using a slug from `track.yaml`. Follow an existing lesson's sections.
2. Add `challenge/` and `debug/`, and optionally `guided/`. Each holds an `exercise.md`, a starter, a solution and hidden tests:
   - Go: `hidden_test.go`
   - Rust: `hidden_tests.rs`
   - TypeScript and NestJS: `hidden.test.ts`

   Hidden tests should assess the contract, not force one implementation.
3. Run `npm run curriculum:build`, then `npm run verify:exercises -- <exercise-id-prefix>`, and commit `curriculum/verification.json`.
4. After a person has reviewed the lesson for accuracy, set `status: reviewed` and `reviewedBy:`. Only then can it become Published.
