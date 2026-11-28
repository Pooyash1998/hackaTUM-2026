from fastapi import APIRouter, HTTPException
from sqlmodel import col, select

from app import matching, tasks
from app.config import CONFIG
from app.models import Match, Request, Senior, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import (
    ClaimBody,
    MatchOut,
    RequestCreate,
    RequestOut,
    RequestWithMatches,
    match_out,
    request_out,
)

router = APIRouter(prefix="/requests", tags=["requests"])


LEGACY_CATEGORY = {"visit": "visit", "event": "event"}


@router.post("", response_model=RequestWithMatches)
def create_request(body: RequestCreate, db: Db):
    """Post a task for a senior. It goes on the board and the best volunteers get offers."""
    senior = get_or_404(db, Senior, body.senior_id)
    cat = body.category
    if cat == "chat" and body.type in LEGACY_CATEGORY:
        cat = LEGACY_CATEGORY[body.type]
    if cat not in CONFIG["categories"]:
        raise HTTPException(400, f"Unknown category {cat}")
    language = body.language or senior.languages[0]
    if language not in senior.languages:
        raise HTTPException(400, f"{senior.first_name} does not speak {language}")
    if body.starts_at is None and body.time_window is None:
        raise HTTPException(400, "Give a start time or a weekly time window")
    req = Request(
        senior_id=senior.id,
        category=cat,
        title=body.title,
        description=body.description,
        mode=body.mode or "",
        language=language,
        starts_at=body.starts_at,
        duration_minutes=body.duration_minutes or 0,
        time_window=body.time_window.model_dump() if body.time_window else {},
        note=body.note,
        radius_km=body.radius_km,
        city=body.city,
        district=body.district,
        lat=body.lat,
        lon=body.lon,
    )
    tasks.apply_defaults(req, senior)
    db.add(req)
    db.commit()
    db.refresh(req)
    created = matching.create_offers(db, req)
    db.refresh(req)
    return RequestWithMatches(
        request=request_out(db, req), matches=[match_out(db, m) for m in created]
    )


@router.post("/{request_id}/claim", response_model=MatchOut)
def claim(request_id: int, body: ClaimBody, db: Db):
    """I'll do it. Remote: booked (accepted). In person: pending_approval."""
    req = get_or_404(db, Request, request_id, "Task")
    v = get_or_404(db, Volunteer, body.volunteer_id)
    try:
        m = tasks.claim(db, req, v)
    except tasks.ClaimError as e:
        raise HTTPException(e.status_code, e.message) from e
    return match_out(db, m)


@router.get("", response_model=list[RequestOut])
def list_requests(
    db: Db,
    coordinator_id: int | None = None,
    senior_id: int | None = None,
    status: str | None = None,
):
    q = select(Request).join(Senior, col(Request.senior_id) == col(Senior.id))
    if coordinator_id is not None:
        q = q.where(Senior.coordinator_id == coordinator_id)
    if senior_id is not None:
        q = q.where(Request.senior_id == senior_id)
    if status is not None:
        q = q.where(Request.status == status)
    rows = db.exec(q.order_by(col(Request.created_at).desc())).all()
    return [request_out(db, r) for r in rows]


@router.get("/{request_id}", response_model=RequestWithMatches)
def get_request(request_id: int, db: Db):
    req = get_or_404(db, Request, request_id)
    matches = db.exec(
        select(Match).where(Match.request_id == req.id).order_by(col(Match.score).desc())
    ).all()
    return RequestWithMatches(
        request=request_out(db, req), matches=[match_out(db, m) for m in matches]
    )
