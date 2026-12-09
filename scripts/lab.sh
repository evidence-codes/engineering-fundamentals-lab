#!/usr/bin/env bash
# Start the whole lab in one terminal: the runner and the web app, with labelled output.
# Ctrl-C stops both. Written for bash 3.2 (the macOS default) as well as newer versions.
#
#   npm run lab            start with the images you have built
#   npm run lab -- go      also build the Go image first if it is missing (go, node, rust)
set -eu
cd "$(dirname "$0")/.."

say() { printf '\033[1m[lab]\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m[lab]\033[0m %s\n' "$*" >&2; exit 1; }

command -v node >/dev/null 2>&1 || fail "Node.js 22+ is required."
command -v docker >/dev/null 2>&1 || fail "Docker is required (Docker Desktop on macOS)."
docker info >/dev/null 2>&1 || fail "Docker is installed but not running. Start Docker Desktop and try again."
[ -d node_modules ] || { say "Installing dependencies (first run)..."; npm install; }

# Configuration: create .env.local with a fresh secret on first run.
if [ ! -f .env.local ] || grep -q '^RUNNER_SHARED_SECRET=replace-with' .env.local; then
  secret=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
  sed "s/^RUNNER_SHARED_SECRET=.*/RUNNER_SHARED_SECRET=$secret/" .env.example > .env.local
  say "Created .env.local with a new RUNNER_SHARED_SECRET."
fi
set -a; . ./.env.local; set +a
RUNNER_PORT="${RUNNER_PORT:-4318}"
WEB_PORT="${PORT:-3000}"

# Sandbox images: build the ones asked for on the command line if missing, report the rest.
image_for() { echo "efl-$1-runner:${EFL_IMAGE_TAG:-dev}"; }
for lang in "$@"; do
  case "$lang" in go|node|rust) ;; *) fail "Unknown image '$lang'. Use go, node or rust." ;; esac
  docker image inspect "$(image_for "$lang")" >/dev/null 2>&1 || bash scripts/build-images.sh "$lang"
done
missing=""
for lang in go node rust; do
  docker image inspect "$(image_for "$lang")" >/dev/null 2>&1 || missing="$missing $lang"
done
[ "$missing" != " go node rust" ] || fail "No sandbox images are built. Run: npm run lab -- go   (or: npm run runner:images for all three)"
if [ -n "$missing" ]; then
  say "Not built:$missing. Exercises in those languages will report that the sandbox is unavailable."
  say "Build them later with: bash scripts/build-images.sh$missing"
fi

say "Building the curriculum..."
npm run -s curriculum:build

# Each service runs in its own process group (set -m), so Ctrl-C reaches this script only,
# and cleanup can stop each service with everything it started.
set -m
pids=""
prefix() { while IFS= read -r line; do printf '[%s] %s\n' "$1" "$line"; done; }
start() {
  label="$1"; shift
  "$@" > >(prefix "$label") 2>&1 &
  pids="$pids $!"
  disown "$!" 2>/dev/null || true  # no "Terminated" job messages on shutdown
}
stop() {
  trap - INT TERM EXIT
  say "Stopping..."
  for pid in $pids; do kill -TERM -- "-$pid" 2>/dev/null || true; done
  sleep 1
  for pid in $pids; do kill -KILL -- "-$pid" 2>/dev/null || true; done
}
trap 'stop; exit 0' INT TERM
trap stop EXIT

start runner npm run -s dev -w apps/runner
start web env PORT="$WEB_PORT" npm run -s dev -w apps/web
set +m

ready=""
for _ in $(seq 1 90); do
  if curl -sf "http://127.0.0.1:$RUNNER_PORT/health" >/dev/null 2>&1 && curl -sf "http://127.0.0.1:$WEB_PORT/api/health" >/dev/null 2>&1; then
    ready=1; break
  fi
  for pid in $pids; do kill -0 "$pid" 2>/dev/null || fail "A service exited during startup; see its output above."; done
  sleep 2
done
[ -n "$ready" ] || fail "The services did not become ready within 3 minutes; see the output above."
say "Ready: open http://localhost:$WEB_PORT  (Ctrl-C stops everything)"

# Keep running until either service exits or Ctrl-C.
while :; do
  for pid in $pids; do
    kill -0 "$pid" 2>/dev/null || { say "A service stopped unexpectedly; shutting down."; exit 1; }
  done
  sleep 2
done
