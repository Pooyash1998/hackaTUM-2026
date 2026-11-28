#!/usr/bin/env bash
# Start the whole stack locally (macOS, Linux, Git Bash/WSL on Windows).
# Usage: ./dev.sh          start backend + frontend
#        ./dev.sh --seed   reset and reseed the demo data first
set -euo pipefail
cd "$(dirname "$0")"

command -v uv >/dev/null || { echo "uv is missing: https://docs.astral.sh/uv/getting-started/installation/"; exit 1; }
command -v npm >/dev/null || { echo "Node.js/npm is missing: https://nodejs.org"; exit 1; }

# kill the whole process group (uvicorn, next) on exit or Ctrl+C
trap 'trap - EXIT INT TERM; echo; echo "Stopping..."; kill 0' EXIT INT TERM

echo "==> backend: installing deps"
(cd backend && uv sync -q)
if [[ "${1:-}" == "--seed" || ! -f backend/mzee.db ]]; then
  if [[ -f backend/app/seed.py ]]; then
    echo "==> backend: seeding demo data"
    (cd backend && uv run python -m app.seed)
  fi
fi

echo "==> frontend: installing deps"
[[ -d frontend/node_modules ]] || (cd frontend && npm install --no-audit --no-fund)

(cd backend && uv run uvicorn app.main:app --reload --port 8000) &
(cd frontend && npm run dev -- --port 3000) &

echo
echo "  Frontend  http://localhost:3000"
echo "  Backend   http://localhost:8000/docs"
echo "  Ctrl+C to stop both"
echo
wait
