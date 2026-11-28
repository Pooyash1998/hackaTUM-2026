from fastapi import APIRouter, HTTPException
from sqlmodel import col, select

from app import matching
from app.models import Match, Request, Senior
from app.routers.common import Db, get_or_404
from app.schemas import RequestCreate, RequestOut, RequestWithMatches, match_out, request_out

router = APIRouter(prefix="/requests", tags=["requests"])


@router.post("", response_model=RequestWithMatches)
def create_request(body: RequestCreate, db: Db):
    """Post a request for a senior and offer it to the best volunteers."""
    senior = get_or_404(db, Senior, body.senior_id)
    language = body.language or senior.languages[0]
    if language not in senior.languages:
        raise HTTPException(400, f"{senior.first_name} does not speak {language}")
    req = Request(
        senior_id=senior.id,
        type=body.type,
        language=language,
        time_window=body.time_window.model_dump(),
        note=body.note,
        radius_km=body.radius_km,
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    created = matching.create_offers(db, req)
    db.refresh(req)
    return RequestWithMatches(
        request=request_out(db, req), matches=[match_out(db, m) for m in created]
    )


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
