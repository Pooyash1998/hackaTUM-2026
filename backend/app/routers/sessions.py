from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException
from sqlmodel import col, select

from app import ledger
from app.config import CONFIG
from app.models import Match, Request, Senior, Session, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import (
    ConfirmBody,
    ConfirmOut,
    SessionCreate,
    SessionOut,
    ledger_row_out,
    session_out,
)

router = APIRouter(prefix="/sessions", tags=["sessions"])


@router.post("", response_model=SessionOut)
def start_session(body: SessionCreate, db: Db):
    """Start a call or visit from an accepted match. Returns the existing open one if any."""
    m = get_or_404(db, Match, body.match_id)
    if m.status != "accepted":
        raise HTTPException(409, "Accept the match before starting a session")
    open_sess = db.exec(
        select(Session).where(Session.match_id == m.id, col(Session.rating).is_(None))
    ).first()
    if open_sess:
        return session_out(db, open_sess)
    req = db.get(Request, m.request_id)
    if req.status == "done":
        raise HTTPException(409, "This request is already done")
    v = db.get(Volunteer, m.volunteer_id)
    if not v.verified and req.type not in CONFIG["unverified_allowed_types"]:
        raise HTTPException(403, "Unverified volunteers can only do calls")
    sess = Session(
        match_id=m.id,
        request_id=req.id,
        volunteer_id=m.volunteer_id,
        senior_id=req.senior_id,
        type=req.type,
    )
    db.add(sess)
    db.commit()
    db.refresh(sess)
    return session_out(db, sess)


@router.get("/{session_id}", response_model=SessionOut)
def get_one(session_id: int, db: Db):
    return session_out(db, get_or_404(db, Session, session_id))


@router.post("/{session_id}/end", response_model=SessionOut)
def end_session(session_id: int, db: Db):
    sess = get_or_404(db, Session, session_id)
    if sess.ended_at is None:
        sess.ended_at = datetime.now(UTC)
        db.add(sess)
        db.commit()
        db.refresh(sess)
    return session_out(db, sess)


@router.post("/{session_id}/confirm", response_model=ConfirmOut)
def confirm(session_id: int, body: ConfirmBody, db: Db):
    """Coordinator thumbs up (credits) or down (flagged, no credits)."""
    sess = get_or_404(db, Session, session_id)
    if sess.rating is not None:
        raise HTTPException(409, "This session is already confirmed")
    senior = db.get(Senior, sess.senior_id)
    if body.coordinator_id is not None and body.coordinator_id != senior.coordinator_id:
        raise HTTPException(403, "Only this senior's coordinator can confirm")
    now = datetime.now(UTC)
    sess.ended_at = sess.ended_at or now
    sess.rating = body.rating
    sess.flagged = body.rating == "down"
    sess.confirmed_by = senior.coordinator_id
    sess.confirmed_at = now
    db.add(sess)
    db.flush()
    award = ledger.award_session(db, sess, now) if body.rating == "up" else ledger.Award()
    req = db.get(Request, sess.request_id)
    req.status = "done"
    db.add(req)
    db.commit()
    db.refresh(sess)
    for row in award.rows:
        db.refresh(row)
    return ConfirmOut(
        session=session_out(db, sess),
        credits_awarded=award.total,
        bonus_awarded=award.bonus,
        capped=award.capped,
        balance=ledger.balance(db, sess.volunteer_id),
        ledger_rows=[ledger_row_out(db, r) for r in award.rows],
    )
