#!/usr/bin/env bash
# Build the three sandbox images used by the runner.
# Set EFL_BASE_MIRROR (e.g. mirror.gcr.io/library) to pull base images through a mirror
# when Docker Hub rate-limits anonymous pulls.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG="${EFL_IMAGE_TAG:-dev}"

if [[ -n "${EFL_BASE_MIRROR:-}" ]]; then
  for base in golang:1.24-alpine node:22-alpine rust:1.85-slim; do
    docker image inspect "$base" >/dev/null 2>&1 || { docker pull "$EFL_BASE_MIRROR/$base" && docker tag "$EFL_BASE_MIRROR/$base" "$base"; }
  done
fi

build() {
  local lang="$1" name="$2"
  echo "==> building $name:$TAG"
  local secret=()
  # EFL_EXTRA_CA: optional CA bundle for builds behind a TLS-intercepting proxy (passed as a build secret).
  if [[ -n "${EFL_EXTRA_CA:-}" ]]; then secret=(--secret "id=extra_ca,src=$EFL_EXTRA_CA"); fi
  # ${secret[@]+...} keeps an empty array safe under `set -u` in bash 3.2 (the macOS default).
  docker build ${secret[@]+"${secret[@]}"} -f "apps/runner/images/Dockerfile.$lang" -t "$name:$TAG" .
}

targets=("${@:-go node rust}")
for target in ${targets[@]}; do
  case "$target" in
    go) build go efl-go-runner ;;
    node) build node efl-node-runner ;;
    rust) build rust efl-rust-runner ;;
    *) echo "unknown image: $target" >&2; exit 2 ;;
  esac
done
