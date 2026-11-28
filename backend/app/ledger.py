"""Append-only credit ledger. Balance is always the sum of rows, never stored.

Functions here add rows but do not commit; the caller commits.
"""

from dataclasses import dataclass, field
from datetime import UTC, datetime, time, timedelta

from sqlmodel import Session as DB
from sqlmodel import col, func, select

from app.config import CONFIG
from app.models import CreditLedger, Redemption, Request, Reward, Senior, Session, Sponsor

C = CONFIG["credits"]


class LedgerError(Exception):
    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


@dataclass
class Award:
    rows: list[CreditLedger] = field(default_factory=list)
    capped: bool = False
    bonus: bool = False
    no_budget: bool = False

    @property
    def total(self) -> int:
        return sum(r.amount for r in self.rows)


def week_bounds(now: datetime) -> tuple[datetime, datetime]:
    """Monday 00:00 UTC to next Monday."""
    d = now.astimezone(UTC).date()
    start = datetime.combine(d - timedelta(days=d.weekday()), time(), UTC)
    return start, start + timedelta(days=7)


def balance(db: DB, volunteer_id: int) -> int:
    total = db.exec(
        select(func.sum(CreditLedger.amount)).where(CreditLedger.volunteer_id == volunteer_id)
    ).one()
    return int(total or 0)


def earned_in_week(db: DB, volunteer_id: int, now: datetime | None = None) -> int:
    start, end = week_bounds(now or datetime.now(UTC))
    total = db.exec(
        select(func.sum(CreditLedger.amount)).where(
            CreditLedger.volunteer_id == volunteer_id,
            CreditLedger.amount > 0,
            CreditLedger.created_at >= start,
            CreditLedger.created_at < end,
        )
    ).one()
    return int(total or 0)


def sponsor_issued(db: DB, sponsor_id: int) -> int:
    total = db.exec(
        select(func.sum(CreditLedger.amount)).where(
            CreditLedger.sponsor_id == sponsor_id, CreditLedger.amount > 0
        )
    ).one()
    return int(total or 0)


def sponsor_order(sponsors: list[Sponsor], senior: Senior, category: str) -> list[Sponsor]:
    """Earmarked pools first (country, city, or "Christmas" for Christmas tasks), then general."""

    def fits(s: Sponsor) -> bool:
        return s.earmark in (senior.country, senior.city) or (
            s.earmark == "Christmas" and category in ("christmas", "event")
        )

    by_id = sorted(sponsors, key=lambda s: s.id)
    return [s for s in by_id if s.earmark and fits(s)] + [s for s in by_id if not s.earmark]


def pick_sponsor(db: DB, senior: Senior, category: str, amount: int) -> Sponsor | None:
    for s in sponsor_order(db.exec(select(Sponsor)).all(), senior, category):
        if s.budget_credits - sponsor_issued(db, s.id) >= amount:
            return s
    return None


def earn_reason(kind: str, senior_name: str) -> str:
    return f"{kind} with {senior_name}"


def bonus_reason(senior_name: str) -> str:
    return f"continuity bonus: {C['continuity_sessions']} weeks with {senior_name}"


def _earn(
    db: DB, award: Award, sess: Session, senior: Senior, cat: str, amount: int, kind, reason, now
) -> None:
    remaining = C["weekly_cap"] - earned_in_week(db, sess.volunteer_id, now)
    if remaining < amount:
        award.capped = True
        amount = max(0, remaining)
    if amount <= 0:
        return
    sponsor = pick_sponsor(db, senior, cat, amount)
    if sponsor is None:
        award.no_budget = True
        return
    row = CreditLedger(
        volunteer_id=sess.volunteer_id,
        session_id=sess.id,
        sponsor_id=sponsor.id,
        amount=amount,
        kind=kind,
        reason=reason,
        created_at=now,
    )
    db.add(row)
    db.flush()
    award.rows.append(row)


def pair_weeks(db: DB, volunteer_id: int, senior_id: int) -> int:
    """Distinct weeks with a well-rated session for this pair."""
    starts = db.exec(
        select(Session.started_at).where(
            Session.volunteer_id == volunteer_id,
            Session.senior_id == senior_id,
            Session.rating == "up",
        )
    ).all()
    return len({week_bounds(s)[0] for s in starts})


def pair_bonuses(db: DB, volunteer_id: int, senior_id: int) -> int:
    n = db.exec(
        select(func.count())
        .select_from(CreditLedger)
        .join(Session, col(CreditLedger.session_id) == col(Session.id))
        .where(
            CreditLedger.kind == "bonus",
            Session.volunteer_id == volunteer_id,
            Session.senior_id == senior_id,
        )
    ).one()
    return int(n or 0)


def award_session(db: DB, sess: Session, now: datetime | None = None) -> Award:
    """Write credit rows for a session already rated "up" (and flushed)."""
    now = now or datetime.now(UTC)
    senior = db.get(Senior, sess.senior_id)
    req = db.get(Request, sess.request_id)
    award = Award()
    reason = req.title or earn_reason(sess.type, senior.first_name)
    _earn(db, award, sess, senior, req.category, req.credits, "earn", reason, now)

    # bonus each time the pair reaches another N distinct weeks
    weeks = pair_weeks(db, sess.volunteer_id, sess.senior_id)
    if weeks // C["continuity_sessions"] > pair_bonuses(db, sess.volunteer_id, sess.senior_id):
        before = len(award.rows)
        reason = bonus_reason(senior.first_name)
        _earn(db, award, sess, senior, req.category, C["continuity_bonus"], "bonus", reason, now)
        award.bonus = len(award.rows) > before
    return award


def redeem(db: DB, volunteer_id: int, reward_id: int, now: datetime | None = None):
    """Spend credits on a reward. Writes one negative row."""
    now = now or datetime.now(UTC)
    reward = db.get(Reward, reward_id)
    if reward is None:
        raise LedgerError("Reward not found", 404)
    if reward.stock <= 0:
        raise LedgerError("This reward is out of stock", 409)
    have = balance(db, volunteer_id)
    if have < reward.credit_price:
        raise LedgerError(
            f"Not enough credits: you have {have}, this costs {reward.credit_price}", 400
        )
    red = Redemption(
        volunteer_id=volunteer_id,
        reward_id=reward.id,
        credits_spent=reward.credit_price,
        created_at=now,
    )
    db.add(red)
    db.flush()
    row = CreditLedger(
        volunteer_id=volunteer_id,
        sponsor_id=reward.sponsor_id,
        redemption_id=red.id,
        amount=-reward.credit_price,
        kind="redeem",
        reason=f"redeemed {reward.name}",
        created_at=now,
    )
    reward.stock -= 1
    db.add(row)
    db.add(reward)
    db.flush()
    return red, row
