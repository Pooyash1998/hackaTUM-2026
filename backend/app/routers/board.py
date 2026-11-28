from datetime import UTC, datetime

from fastapi import APIRouter
from sqlmodel import col, select

from app import tasks
from app.config import CONFIG
from app.models import Coordinator, Match, Request, Senior, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import (
    ApprovalOut,
    BoardOut,
    CategoryCount,
    CategoryOut,
    MatchOut,
    approval_out,
    board_task_out,
    match_out,
)

router = APIRouter(tags=["board"])

ACTIVE = ("pending_approval", "booked", "live", "ended")
FAR = datetime.max.replace(tzinfo=UTC)


@router.get("/categories", response_model=list[CategoryOut])
def categories():
    return [CategoryOut(key=k, **c) for k, c in CONFIG["categories"].items()]


@router.get("/volunteers/{volunteer_id}/board", response_model=BoardOut)
def board(volunteer_id: int, db: Db, category: str | None = None):
    """Open tasks ranked for this volunteer: regulars, picked for you, eligible, locked."""
    v = get_or_404(db, Volunteer, volunteer_id)
    items = tasks.board(db, v)
    counts = {k: 0 for k in CONFIG["categories"]}
    for i in items:
        counts[i["task"].category] = counts.get(i["task"].category, 0) + 1
    if category:
        items = [i for i in items if i["task"].category == category]
    return BoardOut(
        categories=[
            CategoryCount(key=k, label=c["label"], count=counts[k])
            for k, c in CONFIG["categories"].items()
        ],
        tasks=[board_task_out(db, i) for i in items],
    )


@router.get("/volunteers/{volunteer_id}/tasks", response_model=list[MatchOut])
def my_tasks(volunteer_id: int, db: Db):
    """Everything this volunteer claimed: upcoming first, then done and rejected."""
    get_or_404(db, Volunteer, volunteer_id)
    rows = db.exec(
        select(Match).where(
            Match.volunteer_id == volunteer_id,
            col(Match.status).in_(["accepted", "pending_approval", "rejected"]),
        )
    ).all()
    out = [match_out(db, m) for m in rows]
    active = sorted((m for m in out if m.state in ACTIVE), key=lambda m: m.starts_at or FAR)
    past = sorted(
        (m for m in out if m.state not in ACTIVE),
        key=lambda m: m.starts_at or m.created_at,
        reverse=True,
    )
    return active + past


@router.get("/coordinators/{coordinator_id}/approvals", response_model=list[ApprovalOut])
def approvals(coordinator_id: int, db: Db):
    """Volunteers waiting for a yes on in-person tasks for this coordinator's seniors."""
    get_or_404(db, Coordinator, coordinator_id)
    rows = db.exec(
        select(Match)
        .join(Request, col(Match.request_id) == col(Request.id))
        .join(Senior, col(Request.senior_id) == col(Senior.id))
        .where(Match.status == "pending_approval", Senior.coordinator_id == coordinator_id)
        .order_by(col(Request.starts_at))
    ).all()
    return [approval_out(db, m) for m in rows]
