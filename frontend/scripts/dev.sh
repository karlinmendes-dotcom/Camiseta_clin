#!/usr/bin/env sh
# ---------------------------------------------------------------------------
# Dev / preview orchestrator (used by `npm run dev`).
#
# This repo has no separate HTTP backend: the backend is Convex, and the app
# needs BOTH the Convex backend and the Vite dev server running at the same
# time. This script:
#
#   1. Pushes Convex functions once (`convex dev --once`). This also writes
#      VITE_CONVEX_URL to .env.local and regenerates convex/_generated types
#      BEFORE Vite starts, so the app never boots with CONVEX_NOT_CONFIGURED.
#   2. Starts the Convex backend in the background (local deployment on
#      http://127.0.0.1:3210 when no CONVEX_URL is provided) and keeps it
#      alive while Vite runs.
#   3. Starts Vite in the foreground, bound to 0.0.0.0 on the platform
#      injected PORT (default 5173) so the preview is reachable from outside.
# ---------------------------------------------------------------------------
set -e
cd "$(dirname "$0")/.."

echo "[dev] Pushing Convex functions (one-shot)..."
npx convex dev --once

echo "[dev] Starting Convex backend in the background..."
npx convex dev &
CONVEX_PID=$!
trap 'kill "$CONVEX_PID" 2>/dev/null || true' EXIT INT TERM

PORT="${PORT:-5173}"
echo "[dev] Starting Vite on 0.0.0.0:${PORT}..."
npx vite --host 0.0.0.0 --port "${PORT}" --strictPort
