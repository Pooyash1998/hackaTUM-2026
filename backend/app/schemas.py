"""Request and response models, plus helpers that build flat responses."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator
from sqlmodel import Session as DB
from sqlmodel import select

from app.config import CONFIG, DAY_NAMES, DAYS
from app.models import (
    Coordinator,
    CreditLedger,
    Match,
    Redemption,
    Request,
    Reward,
    Senior,
    Session,
    Sponsor,
    Volunteer,
)

TaskType = Literal["call", "visit", "event"]


class TimeWindow(BaseModel):
    day: str
    start: str = Field(pattern=r"^\d{2}:\d{2}$")
    end: str = Field(pattern=r"^\d{2}:\d{2}$")

    @field_validator("day")
    @classmethod
    def valid_day(cls, v: str) -> str:
        v = v.lower()[:3]
        if v not in DAYS:
            raise ValueError(f"day must be one of {DAYS}")
        return v


# ---------- inputs ----------


class SeniorCreate(BaseModel):
    first_name: str
    age: int | None = None
    country: str
    city: str = ""
    lat: float | None = None
    lon: float | None = None
    languages: list[str]
    interests: list[str] = []
    accessibility_needs: list[str] = []
    availability: list[TimeWindow] = []
    coordinator_id: int
    consent_recorded: bool


class VolunteerCreate(BaseModel):
    name: str
    age: int
    country: str
    city: str = ""
    lat: float | None = None
    lon: float | None = None
    languages: list[str]
    interests: list[str] = []
    availability: list[TimeWindow] = []
    skills: list[str] = []
    verified: bool = False


class RequestCreate(BaseModel):
    senior_id: int
    type: TaskType = "call"
    language: str | None = None  # defaults to the senior's first language
    time_window: TimeWindow
    note: str = ""
    radius_km: float | None = None


class SessionCreate(BaseModel):
    match_id: int


class ConfirmBody(BaseModel):
    rating: Literal["up", "down"]
    coordinator_id: int | None = None


class RedemptionCreate(BaseModel):
    volunteer_id: int
    reward_id: int


# ---------- outputs ----------


class CoordinatorOut(BaseModel):
    id: int
    name: str
    organisation: str
    country: str
    visit_radius_km: float


class SponsorOut(BaseModel):
    id: int
    name: str
    budget_credits: int
    earmark: str | None


class SeniorOut(BaseModel):
    id: int
    first_name: str
    age: int | None
    country: str
    city: str
    languages: list[str]
    interests: list[str]
    accessibility_needs: list[str]
    availability: list[dict]
    coordinator_id: int
    consent_recorded: bool


class VolunteerOut(BaseModel):
    id: int
    name: str
    age: int
    country: str
    city: str
    languages: list[str]
    interests: list[str]
    availability: list[dict]
    verified: bool
    skills: list[str]


class RequestOut(BaseModel):
    id: int
    senior_id: int
    senior_first_name: str
    type: str
    language: str
    time_window: dict
    time_label: str
    note: str
    status: str
    created_at: datetime


class MatchOut(BaseModel):
    """One offer, flat, so the volunteer inbox needs a single call."""

    id: int
    request_id: int
    volunteer_id: int
    volunteer_name: str
    score: float
    reason: str
    status: str
    request_type: str
    language: str
    time_window: dict
    time_label: str
    note: str
    senior_id: int
    senior_first_name: str
    senior_age: int | None
    senior_country: str
    senior_city: str
    senior_languages: list[str]
    senior_interests: list[str]
    senior_accessibility_needs: list[str]
    session_id: int | None
    session_status: str | None
    jitsi_url: str | None
    created_at: datetime


class RequestWithMatches(BaseModel):
    request: RequestOut
    matches: list[MatchOut]


class SessionOut(BaseModel):
    id: int
    match_id: int
    request_id: int
    type: str
    volunteer_id: int
    volunteer_name: str
    senior_id: int
    senior_first_name: str
    coordinator_id: int
    jitsi_url: str | None
    room_name: str
    status: str  # live | ended | confirmed | flagged
    started_at: datetime
    ended_at: datetime | None
    duration_seconds: int | None
    rating: str | None
    confirmed_by: int | None
    credits_awarded: int


class LedgerRowOut(BaseModel):
    id: int
    amount: int
    kind: str
    reason: str
    session_id: int | None
    redemption_id: int | None
    sponsor_id: int
    sponsor_name: str
    created_at: datetime


class ConfirmOut(BaseModel):
    session: SessionOut
    credits_awarded: int
    bonus_awarded: bool
    capped: bool
    balance: int
    ledger_rows: list[LedgerRowOut]


class WalletOut(BaseModel):
    volunteer_id: int
    balance: int
    earned_this_week: int
    weekly_cap: int
    cap_remaining: int
    rows: list[LedgerRowOut]


class RewardOut(BaseModel):
    id: int
    name: str
    description: str
    icon: str
    credit_price: int
    sponsor_id: int
    sponsor_name: str
    region: str
    stock: int


class RedemptionOut(BaseModel):
    id: int
    volunteer_id: int
    reward_id: int
    reward_name: str
    credits_spent: int
    status: str
    balance_after: int
    created_at: datetime


class RewardCount(BaseModel):
    reward_id: int
    name: str
    icon: str
    count: int


class DashboardOut(BaseModel):
    sponsor_id: int
    name: str
    budget_credits: int
    credits_funded: int
    credits_remaining: int
    credits_redeemed: int
    hours_of_company: float
    sessions_confirmed: int
    seniors_reached: int
    volunteers_supported: int
    rewards_redeemed: int
    rewards_by_type: list[RewardCount]


# ---------- builders ----------


def time_label(window: dict) -> str:
    day = DAY_NAMES.get(window.get("day", ""), window.get("day", ""))
    return f"{day} {window.get('start', '')}-{window.get('end', '')}".strip()


def jitsi_url(session_id: int, kind: str) -> str | None:
    return f"{CONFIG['jitsi_base_url']}/mzee-{session_id}" if kind == "call" else None


def session_status(s: Session) -> str:
    if s.rating == "down":
        return "flagged"
    if s.rating == "up":
        return "confirmed"
    return "ended" if s.ended_at else "live"


def request_out(db: DB, r: Request) -> RequestOut:
    senior = db.get(Senior, r.senior_id)
    return RequestOut(
        **r.model_dump(exclude={"radius_km"}),
        senior_first_name=senior.first_name,
        time_label=time_label(r.time_window),
    )


def match_out(db: DB, m: Match) -> MatchOut:
    r = db.get(Request, m.request_id)
    s = db.get(Senior, r.senior_id)
    v = db.get(Volunteer, m.volunteer_id)
    sess = db.exec(
        select(Session).where(Session.match_id == m.id).order_by(Session.id.desc())
    ).first()
    return MatchOut(
        id=m.id,
        request_id=r.id,
        volunteer_id=v.id,
        volunteer_name=v.name,
        score=m.score,
        reason=m.reason,
        status=m.status,
        request_type=r.type,
        language=r.language,
        time_window=r.time_window,
        time_label=time_label(r.time_window),
        note=r.note,
        senior_id=s.id,
        senior_first_name=s.first_name,
        senior_age=s.age,
        senior_country=s.country,
        senior_city=s.city,
        senior_languages=s.languages,
        senior_interests=s.interests,
        senior_accessibility_needs=s.accessibility_needs,
        session_id=sess.id if sess else None,
        session_status=session_status(sess) if sess else None,
        jitsi_url=jitsi_url(sess.id, sess.type) if sess else None,
        created_at=m.created_at,
    )


def session_out(db: DB, s: Session) -> SessionOut:
    v = db.get(Volunteer, s.volunteer_id)
    senior = db.get(Senior, s.senior_id)
    earned = db.exec(select(CreditLedger.amount).where(CreditLedger.session_id == s.id)).all()
    duration = int((s.ended_at - s.started_at).total_seconds()) if s.ended_at else None
    return SessionOut(
        id=s.id,
        match_id=s.match_id,
        request_id=s.request_id,
        type=s.type,
        volunteer_id=v.id,
        volunteer_name=v.name,
        senior_id=senior.id,
        senior_first_name=senior.first_name,
        coordinator_id=senior.coordinator_id,
        jitsi_url=jitsi_url(s.id, s.type),
        room_name=f"mzee-{s.id}",
        status=session_status(s),
        started_at=s.started_at,
        ended_at=s.ended_at,
        duration_seconds=duration,
        rating=s.rating,
        confirmed_by=s.confirmed_by,
        credits_awarded=sum(earned),
    )


def ledger_row_out(db: DB, row: CreditLedger) -> LedgerRowOut:
    sponsor = db.get(Sponsor, row.sponsor_id)
    return LedgerRowOut(
        **row.model_dump(exclude={"volunteer_id"}),
        sponsor_name=sponsor.name if sponsor else "",
    )


def reward_out(db: DB, r: Reward) -> RewardOut:
    sponsor = db.get(Sponsor, r.sponsor_id)
    return RewardOut(**r.model_dump(), sponsor_name=sponsor.name if sponsor else "")


def redemption_out(db: DB, red: Redemption, balance_after: int) -> RedemptionOut:
    reward = db.get(Reward, red.reward_id)
    return RedemptionOut(**red.model_dump(), reward_name=reward.name, balance_after=balance_after)


def coordinator_out(c: Coordinator) -> CoordinatorOut:
    return CoordinatorOut(**c.model_dump())
