# Deploy (free tier)

Live demo: https://mzee-imc.vercel.app (Vercel project `mzee`, hobby team `pooyashobbyprojects`).

It is the frontend alone in mock mode: `NEXT_PUBLIC_API_MOCK=1` and no `NEXT_PUBLIC_API_URL`, so `lib/api.ts` answers every call from `lib/mock.ts` and never touches the network. No backend, no cold starts; state lives in the tab and resets on reload. The project is connected to this repo with Root Directory `frontend`: every push to `main` that touches `frontend/` deploys to production, other pushes are skipped.

The full stack (below) adds the FastAPI backend on Render.

| Part | Where | Cost |
| --- | --- | --- |
| Frontend (Next.js) | Vercel Hobby | free |
| Backend (FastAPI, Docker) | Render free web service | free |
| Database | SQLite inside the container, reseeded on boot | free |

No Upstash or other managed DB needed: the demo data is deterministic and `POST /admin/reset` rebuilds it.

## Backend on Render

1. render.com, New, Blueprint, pick this repo. It reads `render.yaml` (Docker, `backend/`, free plan, Frankfurt).
2. Set `FRONTEND_ORIGIN` to the Vercel URL once you have it (comma-separate several).
3. Check `https://<service>.onrender.com/health` and `/docs`.

Test the image locally first:

```bash
cd backend
docker build -t mzee-api .
docker run --rm -p 8000:8000 -e FRONTEND_ORIGIN=http://localhost:3000 mzee-api
```

## Frontend on Vercel

1. vercel.com, Add New Project, import this repo.
2. Root Directory: `frontend`. Framework preset: Next.js (auto).
3. Environment variables (Production and Preview):
   - `NEXT_PUBLIC_API_URL` = the Render URL, no trailing slash. Baked in at build time, so redeploy after changing it.
   - `NEXT_PUBLIC_API_MOCK` = `1` until the backend is live (UI runs on mock data), then `0`.
4. Every push to `main` deploys. `frontend/vercel.json` skips the build when nothing under `frontend/` changed, which saves build minutes with all the backend commits.

## Free tier gotchas (read before the pitch)

- Render free services **sleep after 15 minutes idle** and take about a minute to wake. Open `/health` 2 to 3 minutes before going on stage, and keep a tab polling it.
- Render's free disk is ephemeral: every restart or deploy resets to the seed data. That is fine for the demo, but don't rely on data surviving.
- Don't push to `main` during the pitch: both Vercel and Render auto-deploy it.
