# Mzee

**Gen Z, meet Mzee.**

Mzee matches young volunteers with lonely seniors for calls and visits in a language they share. Volunteers earn credits for confirmed sessions and redeem them for learning tools like tablets and laptops, funded by sponsors.

Built at hackaTUM 2026 for the IMC "Tech for Good" challenge.

**Live demo: [mzee-imc.vercel.app](https://mzee-imc.vercel.app)**

Pick a demo account on the login screen (volunteer Amani, coordinator Wanjiru, sponsor IMC); any password works. The hosted demo runs entirely in the browser on built-in mock data, so it needs no backend and resets when you reload.

## Pitch video

[![Watch the Mzee pitch video (3 min)](docs/media/pitch-thumbnail.jpg)](docs/media/mzee-pitch.mp4)

[Watch the pitch video (3 min, mp4)](docs/media/mzee-pitch.mp4)

## The story

It's Christmas Eve. Grace, 79, lives alone near Nairobi and hasn't spoken to anyone in four days. In Munich, Amani, 20, speaks Swahili and wants to help, but works weekends to pay rent. Mzee brings them together:

- **Care homes** post what their seniors need, from a weekly video chat to Christmas decorating.
- **Volunteers** pick tasks from a board ranked by shared language, interests and free time, with a plain-language reason for every match.
- **Calls happen in the app**, the care home confirms with one tap, and the volunteer earns credits for learning tools like tablets and laptops.
- **Sponsors** like IMC fund the credits and watch the impact live: hours of company, seniors reached, rewards redeemed.

One budget. Two people helped.

**[Read more: inspiration, how we built it, challenges and what's next](docs/ABOUT.md)**

## Stack

| Part | Tech |
| --- | --- |
| Backend | Python 3.13, FastAPI, SQLModel, SQLite, pytest, managed with [uv](https://docs.astral.sh/uv/) |
| Frontend | Next.js 16 (App Router), React, TypeScript, Tailwind v4, violet design system |
| Calls | Jitsi Meet, embedded via iframe |

## Run it locally

Prerequisites: [uv](https://docs.astral.sh/uv/getting-started/installation/) and Node.js 20+.

One command for the whole stack:

- macOS / Linux / Git Bash: `./dev.sh` (add `--seed` to reset demo data)
- Windows: `dev` in cmd, or `.\dev.ps1` in PowerShell (add `-Seed`)

Or by hand:

```bash
# backend, http://localhost:8000 (API docs at /docs)
cd backend
uv sync
uv run python -m app.seed
uv run uvicorn app.main:app --reload

# frontend, http://localhost:3000 (in a second terminal)
cd frontend
npm install
npm run dev
```

Tests: `cd backend && uv run pytest`. Reset demo data any time with `POST /admin/reset`.

## Contributing (team)

- Pull before you push: `git pull --rebase origin main`, never force-push `main`.
- Never commit `.env`, `*.db`, `.venv` or `node_modules`.
- Python deps via `uv add`, JS deps via `npm install`, commit the lockfiles.

## Deploy

The live demo is the frontend alone on Vercel in mock mode (`NEXT_PUBLIC_API_MOCK=1`, no `NEXT_PUBLIC_API_URL`). For the full stack, the backend Docker image runs on Render. See [docs/DEPLOY.md](docs/DEPLOY.md).

## Demo video

The pitch video is scripted in [demo/pitch/pitch.yaml](demo/pitch/pitch.yaml) and rendered with [ndemo](https://github.com/splitbrain/ndemo), narrated by ElevenLabs. With the backend on :8000 and the frontend on :3000 running:

```bash
git clone https://github.com/splitbrain/ndemo ../ndemo
(cd ../ndemo && git apply ../hackaTUM-2026/demo/ndemo-voices.patch && npm install && npm run build)
npx -y @elevenlabs/cli@latest onboard init   # puts ELEVENLABS_API_KEY in .env (gitignored)
../ndemo/ndemo render demo/pitch/pitch.yaml  # writes demo/pitch/pitch.mp4
```

## Docs

- Project story: [docs/ABOUT.md](docs/ABOUT.md)
- Product spec: [docs/PRD.md](docs/PRD.md)
