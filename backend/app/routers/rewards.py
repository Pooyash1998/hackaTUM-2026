from fastapi import APIRouter, HTTPException
from sqlmodel import col, select

from app import ledger
from app.models import Redemption, Reward, Volunteer
from app.routers.common import Db, get_or_404
from app.schemas import (
    RedemptionCreate,
    RedemptionOut,
    RewardOut,
    redemption_out,
    reward_out,
)

router = APIRouter(tags=["rewards"])


@router.get("/rewards", response_model=list[RewardOut])
def list_rewards(db: Db):
    rows = db.exec(select(Reward).order_by(col(Reward.credit_price))).all()
    return [reward_out(db, r) for r in rows]


@router.post("/redemptions", response_model=RedemptionOut)
def create_redemption(body: RedemptionCreate, db: Db):
    get_or_404(db, Volunteer, body.volunteer_id)
    try:
        red, _ = ledger.redeem(db, body.volunteer_id, body.reward_id)
    except ledger.LedgerError as e:
        db.rollback()
        raise HTTPException(e.status_code, e.message) from e
    db.commit()
    db.refresh(red)
    return redemption_out(db, red, ledger.balance(db, body.volunteer_id))


@router.get("/volunteers/{volunteer_id}/redemptions", response_model=list[RedemptionOut])
def volunteer_redemptions(volunteer_id: int, db: Db):
    get_or_404(db, Volunteer, volunteer_id)
    rows = db.exec(
        select(Redemption)
        .where(Redemption.volunteer_id == volunteer_id)
        .order_by(col(Redemption.created_at).desc())
    ).all()
    bal = ledger.balance(db, volunteer_id)
    return [redemption_out(db, r, bal) for r in rows]
