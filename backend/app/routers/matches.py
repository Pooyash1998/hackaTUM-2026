from fastapi import APIRouter, HTTPException
from sqlmodel import select

from app import matching
from app.config import CONFIG
from app.models import Match, Request, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import MatchOut, match_out

router = APIRouter(prefix="/matches", tags=["matches"])


@router.get("/{match_id}", response_model=MatchOut)
def get_match(match_id: int, db: Db):
    return match_out(db, get_or_404(db, Match, match_id))


@router.post("/{match_id}/accept", response_model=MatchOut)
def accept(match_id: int, db: Db):
    m = get_or_404(db, Match, match_id)
    if m.status == "accepted":
        return match_out(db, m)
    if m.status != "offered":
        raise HTTPException(409, f"This offer is {m.status}")
    req = db.get(Request, m.request_id)
    v = db.get(Volunteer, m.volunteer_id)
    if not v.verified and req.type not in CONFIG["unverified_allowed_types"]:
        raise HTTPException(403, "Unverified volunteers can only do calls")
    m.status = "accepted"
    req.status = "matched"
    db.add_all([m, req])
    # other offers for the same request close
    for other in db.exec(
        select(Match).where(Match.request_id == req.id, Match.status == "offered")
    ).all():
        if other.id != m.id:
            other.status = "closed"
            db.add(other)
    db.commit()
    db.refresh(m)
    return match_out(db, m)


@router.post("/{match_id}/decline", response_model=MatchOut)
def decline(match_id: int, db: Db):
    m = get_or_404(db, Match, match_id)
    if m.status != "offered":
        raise HTTPException(409, f"This offer is {m.status}")
    m.status = "declined"
    db.add(m)
    db.commit()
    req = db.get(Request, m.request_id)
    if req.status in ("open", "unmatched"):
        matching.create_offers(db, req)  # refill with the next best volunteer
    db.refresh(m)
    return match_out(db, m)
