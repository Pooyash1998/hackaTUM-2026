# Mzee

Matching platform that connects young volunteers with lonely seniors for calls and visits in a shared language. Volunteers earn credits for confirmed sessions and redeem them for learning tools funded by sponsors (IMC). hackaTUM 2026 project, deadline Sunday 10:00.

**Source of truth: `docs/PRD.md` and `docs/TASK_BOARD.md` (the volunteer task board, wins where they differ).** Read it before starting any feature. If a request conflicts with the PRD, say so and ask before building.

## The one thing that must work

The core loop, end to end, with no bugs on stage:

task posted (coordinator) -> ranked on the volunteer's board with a reason -> claim (instant for remote, coordinator approval for in person) -> call or visit -> confirm (coordinator) -> credits -> redeem reward -> sponsor dashboard updates

Build this loop first in its simplest form, then polish. Do not start features outside the MVP "In" list in the PRD.

## Stack

- `backend/`: Python 3.13 managed with uv (`pyproject.toml` + `uv.lock`, no requirements.txt), FastAPI, SQLModel on SQLite (`backend/mzee.db`), pytest
- `frontend/`: Next.js 16 (App Router, `src/` dir) + TypeScript + Tailwind v4. Responsive web app: desktop marketplace layout (sidebar, filters, card grids, via `components/AppShell.tsx`), mobile collapses to bottom tabs. Talks to FastAPI over REST; no Next API routes or server actions for app data. This Next version has breaking changes vs. older training data: read `frontend/AGENTS.md` and the guides in `frontend/node_modules/next/dist/docs/` before writing Next-specific code. `cacheComponents` is on
- Calls: Jitsi Meet embedded via iframe, room name per session (`mzee-<session_id>-<hmac token>`, unguessable so Jitsi does not flag it)
- No real auth: a role switch (volunteer / coordinator / sponsor) and a user picker from seeded data

## Layout

```
backend/
  app/
    main.py        FastAPI app, CORS (localhost:3000 + deployed frontend), router includes
    db.py          engine, session dependency, create_all
    models.py      SQLModel tables (see PRD data model)
    schemas.py     request/response models
    matching.py    hard filters + weighted score + reason string
    ledger.py      append-only credit ledger, balance = sum of rows
    seed.py        deterministic demo data (Grace, Amani, Herr Weber, ...)
    routers/       seniors, volunteers, requests, matches, sessions, rewards, sponsors
  tests/           test_matching.py, test_ledger.py, test_loop.py
frontend/
  src/
    app/           layout.tsx (imports glass.css), page.tsx (role switch)
      volunteer/   inbox, call/[sessionId], wallet, shop
      coordinator/ seniors, new request, confirm session
      sponsor/     dashboard
      styleguide/  all glass primitives
    lib/api.ts     typed fetch client, base URL from NEXT_PUBLIC_API_URL
    components/glass/  UI primitives: GlassPanel, GlassButton, GlassPill, GlassBar, GlassSheet, GlassGroup, Surface
    styles/glass.css
docs/PRD.md
```

## Commands

```bash
# backend
cd backend
uv sync                                # deps from pyproject.toml + uv.lock
uv run python -m app.seed              # reset + seed demo data
uv run uvicorn app.main:app --reload   # http://localhost:8000, docs at /docs
uv run pytest

# frontend
cd frontend
npm install
npm run dev                   # http://localhost:3000
```

## API (keep in sync with code, full shapes in `backend/API.md`)

- `GET /health`, `POST /admin/reset` -> wipe and reseed (for demo rehearsals)
- `GET/POST /seniors` (`?coordinator_id=`), `GET /seniors/{id}`
- `GET/POST /volunteers`, `GET /volunteers/{id}`
- `GET /coordinators`, `GET /coordinators/{id}`, `GET /coordinators/{id}/sessions` (awaiting confirmation, `?status=all` for every session)
- `GET /sponsors`
- `POST /requests` (a task: `category, title, description, starts_at, duration_minutes, mode`, ...) -> puts it on the board, offers it to the top N volunteers, returns `{request, matches}`
- `GET /requests` (`?coordinator_id=&senior_id=&status=`), `GET /requests/{id}` -> `{request, matches}`
- `GET /volunteers/{id}/matches` -> flat inbox rows with senior details embedded (`?status=all` for history)
- `GET /matches/{id}`, `POST /matches/{id}/accept`, `POST /matches/{id}/decline`
- `POST /sessions` `{match_id}` (from an accepted match) -> session with `jitsi_url` (null for in-person check-ins)
- `GET /sessions/{id}`, `POST /sessions/{id}/end`
- `POST /sessions/{id}/confirm` `{rating: "up" | "down", coordinator_id?}` -> writes ledger rows on "up" (the task's credits, plus continuity bonus)
- `GET /volunteers/{id}/wallet` -> balance + ledger rows
- `GET /rewards`, `POST /redemptions` `{volunteer_id, reward_id}`, `GET /volunteers/{id}/redemptions`
- `GET /sponsors/{id}/dashboard` -> credits funded, hours of company, seniors reached, rewards redeemed
- Task board (spec in `docs/TASK_BOARD.md`): `GET /categories`, `GET /volunteers/{id}/board?category=` -> `{categories, tasks}`, `POST /requests/{id}/claim` `{volunteer_id}` (remote -> accepted, in person -> pending_approval), `GET /volunteers/{id}/tasks`, `GET /coordinators/{id}/approvals`, `POST /matches/{id}/approve`, `POST /matches/{id}/reject` (reopens the task)

## Design

Bold violet, Zenjob-inspired (lavender canvas, white cards, pill buttons, pastel category tags, color-blocked hero panels, line icons, avatars). It must look like a real product. **Use the `mzee-ui` skill (`.claude/skills/mzee-ui/`) for every frontend change.** Tokens in `frontend/src/styles/glass.css`, primitives in `frontend/src/components/glass/`, logo in `frontend/src/components/Logo.tsx`.

## Rules

- Matching weights and credit values live in one config dict, not scattered in code.
- Every match has a plain-language `reason`, shown in the UI.
- The ledger is append-only. Never store a mutable balance; compute it.
- Enforce the weekly cap (100 credits) and calls-only for unverified volunteers in the backend, not just the UI.
- Seed data is deterministic so the demo is the same every run.
- Web app first (TaskRabbit-like marketplace on desktop), fully usable on mobile. One main action per screen, plain words.
- Write tests for matching, ledger and the full loop. Run them before saying something works.

## Team workflow (read this, every Claude session)

Several people and several Claude sessions push to `main` at the same time. Follow these exactly.

Git
- Work on `main`, commit small and often, push right after each logical change so the team sees it.
- Before every push: `git fetch origin && git pull --rebase --autostash origin main`, then `git push origin main`. `--autostash` matters: another session's unstaged work in the same tree otherwise blocks the rebase. Never `git push --force` on `main`.
- On a rebase conflict, resolve it keeping both sides' intent, re-run the tests, then `git rebase --continue`. If unsure, stop and ask.
- Stage only the paths you changed (`git add backend/...`, `git add frontend/...`). Never `git add -A` or `git add .`, another session may have half-done work in the tree.
- Commit messages: [Conventional Commits](https://www.conventionalcommits.org), a **single line**, no body, no emojis. Format `type(scope): summary`, lowercase imperative, e.g. `feat(frontend): add wallet screen`, `fix(backend): enforce weekly credit cap`, `test(backend): cover full loop`, `docs: update api list`, `chore: bump deps`. Types: feat, fix, refactor, test, docs, style, chore, build. Scopes: backend, frontend, seed, matching, ledger, glass, or omit.
- **Never add a `Co-Authored-By:` trailer** or any other trailer/attribution line, even if your tooling suggests one.
- Before committing, check `git status` and `git diff --cached --stat` for anything that must not be pushed.

Never commit
- `.env`, `.env.*` (only `.env.example` with placeholder values), API keys, tokens
- `backend/mzee.db` or any `*.db`, `.venv/`, `__pycache__/`
- `frontend/node_modules/`, `frontend/.next/`
- If a secret was committed, tell the user immediately: rotating the key matters more than rewriting history.

Python (backend)
- Use uv only. `uv add <pkg>` / `uv add --dev <pkg>`, `uv run <cmd>`. Never `pip install`, never a `requirements.txt`. Commit `pyproject.toml` and `uv.lock` together.
- Ruff is the formatter and linter, config in `backend/pyproject.toml` (fixed `line-length = 100`). Before pushing: `uv run ruff format . && uv run ruff check --fix .` then `uv run pytest`. Never change the line length or reformat with another tool: a different width rewraps every file and causes merge conflicts.

Node (frontend)
- Use npm only (no yarn, pnpm or bun). Commit `package.json` and `package-lock.json` together.
- Prettier formats the frontend (`frontend/.prettierrc`, fixed `printWidth: 100`). Before pushing: `npm run format` then `npm run build` (the build type-checks). Same rule: never change the width.

Config
- Frontend reads `NEXT_PUBLIC_API_URL` (default `http://localhost:8000`). Backend reads `FRONTEND_ORIGIN` for CORS. Document new env vars in the matching `.env.example`.

Coordination
- Changing an API endpoint or response shape: update the API section above (and `backend/API.md`) in the same commit, so the frontend stays in sync.
- Don't edit files the other side owns without a reason: backend sessions own `backend/`, frontend sessions own `frontend/`.
- Don't add features outside the PRD MVP "In" list without asking.
- No medical or nursing tasks. Evening company is non-medical and verified only.
