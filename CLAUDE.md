# Mzee

Matching platform that connects young volunteers with lonely seniors for calls and visits in a shared language. Volunteers earn credits for confirmed sessions and redeem them for learning tools funded by sponsors (IMC). hackaTUM 2026 project, deadline Sunday 10:00.

**Source of truth: `docs/PRD.md`.** Read it before starting any feature. If a request conflicts with the PRD, say so and ask before building.

## The one thing that must work

The core loop, end to end, with no bugs on stage:

request (coordinator) -> match (volunteer offer) -> accept -> call -> confirm (coordinator) -> credits -> redeem reward -> sponsor dashboard updates

Build this loop first in its simplest form, then polish. Do not start features outside the MVP "In" list in the PRD.

## Stack

- `backend/`: Python 3.13 managed with uv (`pyproject.toml` + `uv.lock`, no requirements.txt), FastAPI, SQLModel on SQLite (`backend/mzee.db`), pytest
- `frontend/`: Next.js (App Router, `src/` dir) + TypeScript + Tailwind, mobile-first. Talks to FastAPI over REST; no Next API routes or server actions for app data
- Calls: Jitsi Meet embedded via iframe, room name per session (`mzee-<session_id>`)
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
    components/glass/  GlassPanel, GlassButton, GlassPill, GlassBar, GlassSheet, GlassGroup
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

## API (draft, keep in sync with code)

- `GET/POST /seniors`, `GET/POST /volunteers`, `GET /volunteers/{id}`
- `POST /requests` -> runs matching, creates up to N `offered` matches, returns them
- `GET /volunteers/{id}/matches`
- `POST /matches/{id}/accept`, `POST /matches/{id}/decline`
- `POST /sessions` (from an accepted match) -> returns `jitsi_url`
- `POST /sessions/{id}/end`
- `POST /sessions/{id}/confirm` `{rating: "up" | "down"}` -> writes ledger rows on "up"
- `GET /volunteers/{id}/wallet` -> balance + ledger rows
- `GET /rewards`, `POST /redemptions`
- `GET /sponsors/{id}/dashboard` -> credits funded, hours of company, seniors reached, rewards redeemed
- `POST /admin/reset` -> wipe and reseed (for demo rehearsals)

## Design

Apple-style Liquid Glass, adapted for the web. **Use the `liquid-glass-web` skill (`.claude/skills/liquid-glass-web/`) for every frontend change.** Short version: glass only on bars, buttons, chips and sheets; all glass comes from the shared primitives in `frontend/src/components/glass/`; tint only for state; the reduced-transparency and contrast fallbacks are mandatory.

## Rules

- Matching weights and credit values live in one config dict, not scattered in code.
- Every match has a plain-language `reason`, shown in the UI.
- The ledger is append-only. Never store a mutable balance; compute it.
- Enforce the weekly cap (100 credits) and calls-only for unverified volunteers in the backend, not just the UI.
- Seed data is deterministic so the demo is the same every run.
- Keep the UI simple: one main action per screen, big buttons, plain words.
- Write tests for matching, ledger and the full loop. Run them before saying something works.
- Small commits with clear messages. Don't commit `.env`, `*.db` or `node_modules`.
