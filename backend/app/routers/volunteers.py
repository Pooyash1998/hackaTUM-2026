from typing import Literal

from fastapi import APIRouter, HTTPException
from sqlmodel import col, select

from app import ledger, matching
from app.config import CONFIG
from app.models import CreditLedger, Match, Request, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import (
    MatchOut,
    VolunteerCreate,
    VolunteerOut,
    WalletOut,
    ledger_row_out,
    match_out,
)

router = APIRouter(prefix="/volunteers", tags=["volunteers"])


@router.get("", response_model=list[VolunteerOut])
def list_volunteers(db: Db):
    return db.exec(select(Volunteer).order_by(Volunteer.id)).all()


@router.post("", response_model=VolunteerOut)
def create_volunteer(body: VolunteerCreate, db: Db):
    if body.age < CONFIG["min_volunteer_age"]:
        raise HTTPException(400, f"Volunteers must be {CONFIG['min_volunteer_age']} or older")
    if not body.languages:
        raise HTTPException(400, "Add at least one language")
    v = Volunteer(**body.model_dump())
    db.add(v)
    db.commit()
    db.refresh(v)
    return v


@router.get("/{volunteer_id}", response_model=VolunteerOut)
def get_volunteer(volunteer_id: int, db: Db):
    return get_or_404(db, Volunteer, volunteer_id)


@router.get("/{volunteer_id}/matches", response_model=list[MatchOut])
def volunteer_matches(
    volunteer_id: int,
    db: Db,
    status: Literal["active", "all"] = "active",
):
    """Inbox. Active = open offers and accepted matches whose request is not done yet."""
    get_or_404(db, Volunteer, volunteer_id)
    q = (
        select(Match, Request)
        .join(Request, col(Match.request_id) == col(Request.id))
        .where(Match.volunteer_id == volunteer_id)
    )
    if status == "active":
        q = q.where(col(Match.status).in_(["offered", "accepted"]), Request.status != "done")
    rows = db.exec(q).all()
    # fairness: seniors with the fewest sessions this month go first
    load = matching.senior_sessions_this_month(db, list({r.senior_id for _, r in rows}))
    rows = sorted(
        rows,
        key=lambda mr: (mr[0].status != "accepted", load.get(mr[1].senior_id, 0), -mr[0].score),
    )
    return [match_out(db, m) for m, _ in rows]


@router.get("/{volunteer_id}/wallet", response_model=WalletOut)
def wallet(volunteer_id: int, db: Db):
    get_or_404(db, Volunteer, volunteer_id)
    rows = db.exec(
        select(CreditLedger)
        .where(CreditLedger.volunteer_id == volunteer_id)
        .order_by(col(CreditLedger.created_at).desc(), col(CreditLedger.id).desc())
    ).all()
    week = ledger.earned_in_week(db, volunteer_id)
    cap = CONFIG["credits"]["weekly_cap"]
    return WalletOut(
        volunteer_id=volunteer_id,
        balance=ledger.balance(db, volunteer_id),
        earned_this_week=week,
        weekly_cap=cap,
        cap_remaining=max(0, cap - week),
        rows=[ledger_row_out(db, r) for r in rows],
    )
