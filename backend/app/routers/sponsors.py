from collections import Counter

from fastapi import APIRouter
from sqlmodel import col, select

from app.models import CreditLedger, Redemption, Request, Reward, Session, Sponsor
from app.routers.common import Db, get_or_404
from app.schemas import DashboardOut, RewardCount, SponsorOut

router = APIRouter(prefix="/sponsors", tags=["sponsors"])


@router.get("", response_model=list[SponsorOut])
def list_sponsors(db: Db):
    return db.exec(select(Sponsor).order_by(Sponsor.id)).all()


@router.get("/{sponsor_id}/dashboard", response_model=DashboardOut)
def dashboard(sponsor_id: int, db: Db):
    sp = get_or_404(db, Sponsor, sponsor_id)
    rows = db.exec(select(CreditLedger).where(CreditLedger.sponsor_id == sp.id)).all()
    earned = [r for r in rows if r.amount > 0]
    funded = sum(r.amount for r in earned)
    session_ids = {r.session_id for r in earned if r.session_id}
    sessions = (
        db.exec(select(Session).where(col(Session.id).in_(session_ids))).all()
        if session_ids
        else []
    )
    # planned task length, so a short live demo call still counts as a full call
    req_ids = [s.request_id for s in sessions]
    minutes = sum(
        db.exec(select(Request.duration_minutes).where(col(Request.id).in_(req_ids))).all()
    )

    redeemed = db.exec(
        select(Redemption, Reward)
        .join(Reward, col(Redemption.reward_id) == col(Reward.id))
        .where(Reward.sponsor_id == sp.id)
    ).all()
    counts = Counter(rw.id for _, rw in redeemed)
    rewards = db.exec(select(Reward).where(Reward.sponsor_id == sp.id).order_by(Reward.id)).all()
    return DashboardOut(
        sponsor_id=sp.id,
        name=sp.name,
        budget_credits=sp.budget_credits,
        credits_funded=funded,
        credits_remaining=sp.budget_credits - funded,
        credits_redeemed=sum(red.credits_spent for red, _ in redeemed),
        hours_of_company=round(minutes / 60, 2),
        sessions_confirmed=len(sessions),
        seniors_reached=len({s.senior_id for s in sessions}),
        volunteers_supported=len({r.volunteer_id for r in earned}),
        rewards_redeemed=len(redeemed),
        rewards_by_type=[
            RewardCount(reward_id=r.id, name=r.name, icon=r.icon, count=counts.get(r.id, 0))
            for r in rewards
        ],
    )
