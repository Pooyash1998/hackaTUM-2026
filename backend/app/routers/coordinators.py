from typing import Literal

from fastapi import APIRouter
from sqlmodel import col, select

from app.models import Coordinator, Senior, Session
from app.routers.common import Db, get_or_404
from app.schemas import CoordinatorOut, SessionOut, session_out

router = APIRouter(prefix="/coordinators", tags=["coordinators"])


@router.get("", response_model=list[CoordinatorOut])
def list_coordinators(db: Db):
    return db.exec(select(Coordinator).order_by(Coordinator.id)).all()


@router.get("/{coordinator_id}", response_model=CoordinatorOut)
def get_coordinator(coordinator_id: int, db: Db):
    return get_or_404(db, Coordinator, coordinator_id)


@router.get("/{coordinator_id}/sessions", response_model=list[SessionOut])
def coordinator_sessions(
    coordinator_id: int,
    db: Db,
    status: Literal["pending", "all"] = "pending",
):
    """Sessions for this coordinator's seniors. Default: awaiting confirmation."""
    get_or_404(db, Coordinator, coordinator_id)
    senior_ids = db.exec(select(Senior.id).where(Senior.coordinator_id == coordinator_id)).all()
    q = select(Session).where(col(Session.senior_id).in_(senior_ids))
    if status == "pending":
        q = q.where(col(Session.rating).is_(None))
    rows = db.exec(q.order_by(col(Session.started_at).desc())).all()
    return [session_out(db, s) for s in rows]
