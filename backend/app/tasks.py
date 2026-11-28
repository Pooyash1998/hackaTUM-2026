"""Task helpers: category defaults, time windows and eligibility."""

from datetime import UTC, datetime, time, timedelta

from sqlmodel import Session as DB
from sqlmodel import select

from app import ledger, matching
from app.config import CONFIG, DAYS
from app.matching import tz_for
from app.models import Coordinator, Match, Request, Senior, Session, Volunteer

CATS = CONFIG["categories"]


def category(key: str) -> dict:
    return CATS.get(key, CATS["chat"])


def task_type(cat: str, mode: str) -> str:
    """Legacy type used by sessions and the Jitsi link."""
    if mode == "remote":
        return "call"
    return "event" if cat == "event" else "visit"


def window_from_start(starts_at: datetime, minutes: int, country: str) -> dict:
    local = starts_at.astimezone(tz_for(country))
    end = local + timedelta(minutes=minutes)
    end_txt = end.strftime("%H:%M") if end.date() == local.date() else "24:00"
    return {"day": DAYS[local.weekday()], "start": local.strftime("%H:%M"), "end": end_txt}


def next_start(window: dict, country: str, now: datetime | None = None) -> datetime:
    """Next time the window's day and start come round, in UTC."""
    now = now or datetime.now(UTC)
    tz = tz_for(country)
    local_now = now.astimezone(tz)
    h, m = (int(x) for x in window["start"].split(":"))
    days = (DAYS.index(window["day"]) - local_now.weekday()) % 7
    start = datetime.combine(local_now.date() + timedelta(days=days), time(h, m), tz)
    if start <= local_now:
        start += timedelta(days=7)
    return start.astimezone(UTC)


def apply_defaults(req: Request, senior: Senior, now: datetime | None = None) -> Request:
    """Fill category defaults, place and time fields that were not given."""
    cat = category(req.category)
    req.mode = req.mode or cat["mode"]
    req.duration_minutes = req.duration_minutes or cat["duration_minutes"]
    req.credits = cat["credits"]
    req.requires_verified = req.mode == "in_person" or cat["requires_verified"]
    req.type = task_type(req.category, req.mode)
    req.title = req.title or f"{cat['label']} with {senior.display_name or senior.first_name}"
    req.city = req.city or senior.city
    req.district = req.district or senior.district
    if req.lat is None or req.lon is None:
        req.lat, req.lon = senior.lat, senior.lon
    if req.starts_at is None:
        req.starts_at = next_start(req.time_window, senior.country, now)
    if not req.time_window or "day" not in req.time_window:
        req.time_window = window_from_start(req.starts_at, req.duration_minutes, senior.country)
    return req


def senior_name(senior: Senior) -> str:
    return senior.display_name or senior.first_name


# ---------- board ----------


def regular_seniors(db: DB, volunteer_id: int) -> set[int]:
    rows = db.exec(
        select(Session.senior_id).where(
            Session.volunteer_id == volunteer_id, Session.rating == "up"
        )
    ).all()
    return set(rows)


def board(db: DB, v: Volunteer, now: datetime | None = None) -> list[dict]:
    """Open tasks this volunteer can see, scored, best first. Each item is a dict."""
    now = now or datetime.now(UTC)
    seniors = {s.id: s for s in db.exec(select(Senior)).all()}
    coords = {c.id: c for c in db.exec(select(Coordinator)).all()}
    regular = regular_seniors(db, v.id)
    picked = {
        m.request_id: m
        for m in db.exec(
            select(Match).where(Match.volunteer_id == v.id, Match.status == "offered")
        ).all()
    }
    cap_left = CONFIG["credits"]["weekly_cap"] - ledger.earned_in_week(db, v.id, now)
    default_radius = CONFIG["matching"]["default_visit_radius_km"]
    items = []
    for req in db.exec(select(Request).where(Request.status == "open")).all():
        if req.starts_at and req.starts_at + timedelta(minutes=req.duration_minutes) < now:
            continue
        if req.language not in v.languages:
            continue  # no shared language: not shown at all
        senior = seniors[req.senior_id]
        coord = coords.get(senior.coordinator_id)
        radius = req.radius_km or (coord.visit_radius_km if coord else default_radius)
        cand = matching.score_candidate(v, senior, req, senior.id in regular, radius, now)
        if matching.is_in_person(req) and (cand.distance_km is None or cand.distance_km > radius):
            continue  # too far for an in-person task
        locked = None
        if matching.needs_verified(req) and not v.verified:
            locked = "Verified volunteers only"
        elif cap_left <= 0:
            locked = "You reached this week's 100 credits"
        items.append(
            {
                "task": req,
                "senior": senior,
                "coordinator": coord,
                "score": cand.score,
                "reason": cand.reason,
                "distance_km": None if cand.distance_km is None else round(cand.distance_km, 1),
                "eligible": locked is None,
                "locked_reason": locked,
                "picked_for_you": req.id in picked,
                "regular": senior.id in regular,
                "match_id": picked[req.id].id if req.id in picked else None,
            }
        )
    far_future = datetime.max.replace(tzinfo=UTC)
    items.sort(
        key=lambda i: (
            not i["eligible"],
            not i["regular"],
            not i["picked_for_you"],
            -i["score"],
            i["task"].starts_at or far_future,
            i["task"].id,
        )
    )
    return items


# ---------- claiming ----------


class ClaimError(Exception):
    def __init__(self, status_code: int, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.message = message


def claim(db: DB, req: Request, v: Volunteer, now: datetime | None = None) -> Match:
    """Remote tasks are booked at once, in-person ones wait for the coordinator."""
    now = now or datetime.now(UTC)
    m = db.exec(select(Match).where(Match.request_id == req.id, Match.volunteer_id == v.id)).first()
    if m and m.status in ("accepted", "pending_approval"):
        return m
    if m and m.status == "rejected":
        raise ClaimError(409, "The coordinator picked someone else for this task")
    if req.status != "open":
        raise ClaimError(409, "Someone already took this task")
    senior = db.get(Senior, req.senior_id)
    if req.language not in v.languages:
        raise ClaimError(403, f"This task needs someone who speaks {req.language}")
    if matching.needs_verified(req) and not v.verified:
        raise ClaimError(403, "Only verified volunteers can do in-person tasks")
    if ledger.earned_in_week(db, v.id, now) >= CONFIG["credits"]["weekly_cap"]:
        raise ClaimError(403, "You reached this week's 100 credits. Try again next week")
    if m is None:
        coord = db.get(Coordinator, senior.coordinator_id)
        radius = req.radius_km or coord.visit_radius_km
        met = senior.id in regular_seniors(db, v.id)
        cand = matching.score_candidate(v, senior, req, met, radius, now)
        m = Match(
            request_id=req.id,
            volunteer_id=v.id,
            score=cand.score,
            reason=cand.reason,
            breakdown=cand.breakdown,
        )
    m.status = "pending_approval" if matching.is_in_person(req) else "accepted"
    req.status = "claimed"
    db.add_all([m, req])
    for other in db.exec(
        select(Match).where(Match.request_id == req.id, Match.status == "offered")
    ).all():
        if other.id != m.id:
            other.status = "closed"
            db.add(other)
    db.commit()
    db.refresh(m)
    return m
