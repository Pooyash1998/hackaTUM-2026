import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import create_db
from app.routers import (
    admin,
    board,
    coordinators,
    matches,
    requests,
    rewards,
    seniors,
    sessions,
    sponsors,
    volunteers,
)
from app.seed import seed_if_empty


@asynccontextmanager
async def lifespan(_: FastAPI):
    create_db()
    if os.environ.get("MZEE_AUTOSEED", "1") != "0":
        seed_if_empty()
    yield


app = FastAPI(title="Mzee API", version="0.1.0", lifespan=lifespan)

origins = ["http://localhost:3000", "http://127.0.0.1:3000"]
origins += [
    o.strip().rstrip("/") for o in os.environ.get("FRONTEND_ORIGIN", "").split(",") if o.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (
    seniors,
    volunteers,
    coordinators,
    board,
    requests,
    matches,
    sessions,
    rewards,
    sponsors,
    admin,
):
    app.include_router(r.router)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/")
def root():
    return {"name": "Mzee API", "docs": "/docs"}
