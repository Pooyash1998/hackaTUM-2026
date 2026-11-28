"""Request and response models, plus helpers that build flat responses."""

import hashlib
import hmac
import os
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, field_validator
from sqlmodel import Session as DB
from sqlmodel import col, select

from app.config import CONFIG, DAY_NAMES, DAYS
from app.matching import tz_for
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
    display_name: str | None = None
    age: int | None = None
    country: str
    city: str = ""
    district: str = ""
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
    """A task. Give starts_at (UTC) or a weekly time_window (senior's local time)."""

    senior_id: int
    category: str = "chat"
    title: str = ""
    description: str = ""
    mode: Literal["remote", "in_person"] | None = None  # defaults to the category's mode
    type: TaskType | None = None  # legacy: "visit" or "event" picks that category
    language: str | None = None  # defaults to the senior's first language
    starts_at: datetime | None = None
    duration_minutes: int | None = None
    time_window: TimeWindow | None = None
    note: str = ""
    radius_km: float | None = None
    city: str = ""
    district: str = ""
    lat: float | None = None
    lon: float | None = None


class ClaimBody(BaseModel):
    volunteer_id: int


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
    display_name: str | None
    age: int | None
    country: str
    city: str
    district: str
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


class CategoryOut(BaseModel):
    key: str
    label: str
    credits: int
    mode: str
    duration_minutes: int
    requires_verified: bool
    safety_note: str


class RequestOut(BaseModel):
    """A task. Times in time_label and time_window are the senior's local time."""

    id: int
    senior_id: int
    senior_first_name: str
    senior_display_name: str
    senior_age: int | None
    senior_country: str
    senior_city: str
    senior_languages: list[str]
    senior_interests: list[str]
    senior_accessibility_needs: list[str]
    coordinator_id: int
    coordinator_organisation: str
    category: str
    category_label: str
    title: str
    description: str
    safety_note: str
    mode: str
    type: str
    language: str
    starts_at: datetime | None
    duration_minutes: int
    credits: int
    requires_verified: bool
    city: str
    district: str
    lat: float | None
    lon: float | None
    time_window: dict
    time_label: str
    note: str
    status: str
    created_at: datetime


class BoardTask(RequestOut):
    score: float
    reason: str
    distance_km: float | None
    eligible: bool
    locked_reason: str | None
    picked_for_you: bool
    regular: bool
    match_id: int | None  # the "Picked for you" offer, if any


class CategoryCount(BaseModel):
    key: str
    label: str
    count: int


class BoardOut(BaseModel):
    categories: list[CategoryCount]
    tasks: list[BoardTask]


class MatchOut(BaseModel):
    """One match, flat, with the task embedded, so a list needs a single call."""

    id: int
    request_id: int
    volunteer_id: int
    volunteer_name: str
    score: float
    reason: str
    status: str
    # pending_approval, booked, live, ended, done, flagged, rejected (or offered, declined, closed)
    state: str
    request_type: str
    category: str
    title: str
    mode: str
    credits: int
    starts_at: datetime | None
    duration_minutes: int
    language: str
    time_window: dict
    time_label: str
    note: str
    senior_id: int
    senior_first_name: str
    senior_display_name: str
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
    task: RequestOut


class VolunteerProfile(BaseModel):
    id: int
    name: str
    age: int
    city: str
    country: str
    verified: bool
    languages: list[str]
    skills: list[str]
    interests: list[str]
    sessions_done: int
    visits_done: int
    thumbs_up_rate: float | None


class ApprovalOut(MatchOut):
    volunteer: VolunteerProfile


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


class WeekPoint(BaseModel):
    week_start: str  # ISO date of the Monday
    credits: int
    hours: float
    sessions: int


class CategoryPoint(BaseModel):
    category: str
    label: str
    sessions: int
    hours: float


class CountryPoint(BaseModel):
    country: str
    seniors: int
    sessions: int


class ImpactEvent(BaseModel):
    kind: Literal["session", "redemption"]
    at: datetime
    volunteer_id: int
    volunteer_name: str
    senior_id: int | None = None
    senior_name: str | None = None
    category: str | None = None
    title: str | None = None
    credits: int
    reward_name: str | None = None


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
    weekly: list[WeekPoint] = []
    by_category: list[CategoryPoint] = []
    by_country: list[CountryPoint] = []
    recent: list[ImpactEvent] = []


# ---------- builders ----------


MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
]


def time_label(window: dict, starts_at: datetime | None = None, country: str = "") -> str:
    """Plain words in the senior's local time, e.g. "Thursday 4 December, 15:30-16:00"."""
    day = DAY_NAMES.get(window.get("day", ""), window.get("day", ""))
    span = f"{window.get('start', '')}-{window.get('end', '')}"
    if starts_at is None:
        return f"{day} {span}".strip()
    local = starts_at.astimezone(tz_for(country))
    return f"{day} {local.day} {MONTHS[local.month - 1]}, {span}"


def room_name(session_id: int) -> str:
    # unguessable but stable per session, so Jitsi doesn't flag the room as unsafe
    secret = os.environ.get("JITSI_ROOM_SECRET", "mzee-demo-rooms").encode()
    token = hmac.new(secret, str(session_id).encode(), hashlib.sha256).hexdigest()[:16]
    return f"mzee-{session_id}-{token}"


def jitsi_url(session_id: int, kind: str) -> str | None:
    return f"{CONFIG['jitsi_base_url']}/{room_name(session_id)}" if kind == "call" else None


def session_status(s: Session) -> str:
    if s.rating == "down":
        return "flagged"
    if s.rating == "up":
        return "confirmed"
    return "ended" if s.ended_at else "live"


def match_state(m: Match, sess: Session | None) -> str:
    if m.status != "accepted":
        return m.status
    if sess is None:
        return "booked"
    return {"confirmed": "done"}.get(session_status(sess), session_status(sess))


def request_out(db: DB, r: Request) -> RequestOut:
    senior = db.get(Senior, r.senior_id)
    coord = db.get(Coordinator, senior.coordinator_id)
    cat = CONFIG["categories"].get(r.category, {})
    return RequestOut(
        **r.model_dump(exclude={"radius_km"}),
        senior_first_name=senior.first_name,
        senior_display_name=senior.display_name or senior.first_name,
        senior_age=senior.age,
        senior_country=senior.country,
        senior_city=senior.city,
        senior_languages=senior.languages,
        senior_interests=senior.interests,
        senior_accessibility_needs=senior.accessibility_needs,
        coordinator_id=senior.coordinator_id,
        coordinator_organisation=coord.organisation if coord else "",
        category_label=cat.get("label", r.category),
        safety_note=cat.get("safety_note", ""),
        time_label=time_label(r.time_window, r.starts_at, senior.country),
    )


def board_task_out(db: DB, item: dict) -> BoardTask:
    base = request_out(db, item["task"]).model_dump()
    keys = ("score", "reason", "distance_km", "eligible", "locked_reason")
    extra = {k: item[k] for k in (*keys, "picked_for_you", "regular", "match_id")}
    return BoardTask(**base, **extra)


def match_out(db: DB, m: Match) -> MatchOut:
    r = db.get(Request, m.request_id)
    task = request_out(db, r)
    v = db.get(Volunteer, m.volunteer_id)
    sess = db.exec(
        select(Session).where(Session.match_id == m.id).order_by(col(Session.id).desc())
    ).first()
    return MatchOut(
        id=m.id,
        request_id=r.id,
        volunteer_id=v.id,
        volunteer_name=v.name,
        score=m.score,
        reason=m.reason,
        status=m.status,
        state=match_state(m, sess),
        request_type=r.type,
        category=r.category,
        title=r.title,
        mode=r.mode,
        credits=r.credits,
        starts_at=r.starts_at,
        duration_minutes=r.duration_minutes,
        language=r.language,
        time_window=r.time_window,
        time_label=task.time_label,
        note=r.note,
        senior_id=task.senior_id,
        senior_first_name=task.senior_first_name,
        senior_display_name=task.senior_display_name,
        senior_age=task.senior_age,
        senior_country=task.senior_country,
        senior_city=task.senior_city,
        senior_languages=task.senior_languages,
        senior_interests=task.senior_interests,
        senior_accessibility_needs=task.senior_accessibility_needs,
        session_id=sess.id if sess else None,
        session_status=session_status(sess) if sess else None,
        jitsi_url=jitsi_url(sess.id, sess.type) if sess else None,
        created_at=m.created_at,
        task=task,
    )


def volunteer_profile(db: DB, v: Volunteer) -> VolunteerProfile:
    rated = db.exec(
        select(Session.rating, Session.type).where(
            Session.volunteer_id == v.id, col(Session.rating).is_not(None)
        )
    ).all()
    ups = sum(r == "up" for r, _ in rated)
    return VolunteerProfile(
        id=v.id,
        name=v.name,
        age=v.age,
        city=v.city,
        country=v.country,
        verified=v.verified,
        languages=v.languages,
        skills=v.skills,
        interests=v.interests,
        sessions_done=ups,
        visits_done=sum(r == "up" and t != "call" for r, t in rated),
        thumbs_up_rate=round(ups / len(rated), 2) if rated else None,
    )


def approval_out(db: DB, m: Match) -> ApprovalOut:
    base = match_out(db, m).model_dump()
    v = db.get(Volunteer, m.volunteer_id)
    return ApprovalOut(**base, volunteer=volunteer_profile(db, v))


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
        room_name=room_name(s.id),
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
