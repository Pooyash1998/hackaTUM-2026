from fastapi import APIRouter, HTTPException

from app import matching, tasks
from app.models import Match, Request, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import MatchOut, match_out

router = APIRouter(prefix="/matches", tags=["matches"])


@router.get("/{match_id}", response_model=MatchOut)
def get_match(match_id: int, db: Db):
    return match_out(db, get_or_404(db, Match, match_id))


@router.post("/{match_id}/accept", response_model=MatchOut)
def accept(match_id: int, db: Db):
    """Accept an offer. Same rules as claiming: in-person goes to the coordinator first."""
    m = get_or_404(db, Match, match_id)
    if m.status not in ("offered", "accepted", "pending_approval"):
        raise HTTPException(409, f"This offer is {m.status}")
    try:
        m = tasks.claim(db, db.get(Request, m.request_id), db.get(Volunteer, m.volunteer_id))
    except tasks.ClaimError as e:
        raise HTTPException(e.status_code, e.message) from e
    return match_out(db, m)


@router.post("/{match_id}/approve", response_model=MatchOut)
def approve(match_id: int, db: Db):
    m = get_or_404(db, Match, match_id)
    if m.status == "accepted":
        return match_out(db, m)
    if m.status != "pending_approval":
        raise HTTPException(409, f"This request is {m.status}")
    m.status = "accepted"
    db.add(m)
    db.commit()
    db.refresh(m)
    return match_out(db, m)


@router.post("/{match_id}/reject", response_model=MatchOut)
def reject(match_id: int, db: Db):
    """Not this time: the task goes back on the board."""
    m = get_or_404(db, Match, match_id)
    if m.status != "pending_approval":
        raise HTTPException(409, f"This request is {m.status}")
    m.status = "rejected"
    req = db.get(Request, m.request_id)
    req.status = "open"
    db.add_all([m, req])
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
    if req.status == "open":
        matching.create_offers(db, req)  # refill with the next best volunteer
    db.refresh(m)
    return match_out(db, m)
