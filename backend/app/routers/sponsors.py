from collections import Counter, defaultdict
from datetime import UTC, datetime, timedelta

from fastapi import APIRouter
from sqlmodel import col, select

from app import ledger
from app.config import CONFIG
from app.models import (
    CreditLedger,
    Redemption,
    Request,
    Reward,
    Senior,
    Session,
    Sponsor,
    Volunteer,
)
from app.routers.common import Db, get_or_404
from app.schemas import (
    CategoryPoint,
    CountryPoint,
    DashboardOut,
    ImpactEvent,
    RewardCount,
    SponsorOut,
    WeekPoint,
)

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
    reqs = {r.id: r for r in db.exec(select(Request).where(col(Request.id).in_(req_ids))).all()}
    minutes = sum(r.duration_minutes for r in reqs.values())
    sess_by_id = {s.id: s for s in sessions}

    redeemed = db.exec(
        select(Redemption, Reward)
        .join(Reward, col(Redemption.reward_id) == col(Reward.id))
        .where(Reward.sponsor_id == sp.id)
    ).all()
    counts = Counter(rw.id for _, rw in redeemed)
    rewards = db.exec(select(Reward).where(Reward.sponsor_id == sp.id).order_by(Reward.id)).all()
    vol_ids = {r.volunteer_id for r in rows}
    vols = {v.id: v for v in db.exec(select(Volunteer).where(col(Volunteer.id).in_(vol_ids))).all()}
    sen_ids = {s.senior_id for s in sessions}
    sens = {x.id: x for x in db.exec(select(Senior).where(col(Senior.id).in_(sen_ids))).all()}

    # last 10 weeks, credits by earn date, hours and sessions by session start
    this_monday = ledger.week_bounds(datetime.now(UTC))[0]
    weeks = [this_monday - timedelta(weeks=k) for k in range(9, -1, -1)]
    credits_w, minutes_w, sessions_w = defaultdict(int), defaultdict(int), defaultdict(int)
    for r in earned:
        credits_w[ledger.week_bounds(_utc(r.created_at))[0]] += r.amount
    for x in sessions:
        wk = ledger.week_bounds(_utc(x.started_at))[0]
        sessions_w[wk] += 1
        minutes_w[wk] += reqs[x.request_id].duration_minutes if x.request_id in reqs else 0
    weekly = [
        WeekPoint(
            week_start=w.date().isoformat(),
            credits=credits_w[w],
            hours=round(minutes_w[w] / 60, 1),
            sessions=sessions_w[w],
        )
        for w in weeks
    ]

    cat_s, cat_m = Counter(), Counter()
    for x in sessions:
        r = reqs.get(x.request_id)
        if r:
            cat_s[r.category] += 1
            cat_m[r.category] += r.duration_minutes
    labels = {k: v["label"] for k, v in CONFIG["categories"].items()}
    by_category = [
        CategoryPoint(category=c, label=labels.get(c, c), sessions=n, hours=round(cat_m[c] / 60, 1))
        for c, n in cat_s.most_common()
    ]

    country_sen, country_s = defaultdict(set), Counter()
    for x in sessions:
        sen = sens.get(x.senior_id)
        if sen:
            country_sen[sen.country].add(sen.id)
            country_s[sen.country] += 1
    by_country = [
        CountryPoint(country=c, seniors=len(country_sen[c]), sessions=n)
        for c, n in country_s.most_common()
    ]

    events: list[ImpactEvent] = []
    for r in sorted(earned, key=lambda r: r.created_at, reverse=True):
        if len(events) >= 12:
            break
        x = sess_by_id.get(r.session_id) if r.session_id else None
        if not x or r.kind != "earn":
            continue
        req, sen, v = reqs.get(x.request_id), sens.get(x.senior_id), vols.get(r.volunteer_id)
        events.append(
            ImpactEvent(
                kind="session",
                at=_utc(r.created_at),
                volunteer_id=r.volunteer_id,
                volunteer_name=v.name if v else "",
                senior_id=x.senior_id,
                senior_name=(sen.display_name or sen.first_name) if sen else None,
                category=req.category if req else None,
                title=req.title if req else None,
                credits=r.amount,
            )
        )
    red_vols = {v.id: v for v in db.exec(select(Volunteer)).all()} if redeemed else {}
    for red, rw in sorted(redeemed, key=lambda p: p[0].created_at, reverse=True)[:6]:
        v = red_vols.get(red.volunteer_id)
        events.append(
            ImpactEvent(
                kind="redemption",
                at=_utc(red.created_at),
                volunteer_id=red.volunteer_id,
                volunteer_name=v.name if v else "",
                credits=red.credits_spent,
                reward_name=rw.name,
            )
        )
    events.sort(key=lambda e: e.at, reverse=True)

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
        weekly=weekly,
        by_category=by_category,
        by_country=by_country,
        recent=events[:12],
    )


def _utc(d: datetime) -> datetime:
    return d if d.tzinfo else d.replace(tzinfo=UTC)
