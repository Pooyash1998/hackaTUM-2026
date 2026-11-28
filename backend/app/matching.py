"""Matching: hard filters, weighted score, fairness and a one-line reason."""

import math
import re
from collections import Counter
from dataclasses import dataclass, field
from datetime import UTC, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlmodel import Session as DB
from sqlmodel import col, func, select

from app.config import CONFIG, DAY_NAMES, DAYS
from app.models import Coordinator, Match, Request, Senior, Session, Volunteer

M = CONFIG["matching"]
WEEK_MIN = 7 * 24 * 60

# ---------- time slots ----------


def tz_for(country: str) -> ZoneInfo:
    return ZoneInfo(CONFIG["timezones"].get(country, CONFIG["default_timezone"]))


def _parse_hhmm(value: str) -> tuple[int, int]:
    h, m = value.split(":")
    return int(h), int(m)


def slot_to_utc_minutes(slot: dict, tz: ZoneInfo, ref: datetime) -> tuple[int, int]:
    """Slot in local time -> minutes since Monday 00:00 UTC of ref's week."""
    ref_utc = ref.astimezone(UTC)
    anchor = datetime.combine(ref_utc.date() - timedelta(days=ref_utc.weekday()), time(), UTC)
    local_today = ref.astimezone(tz).date()
    local_monday = local_today - timedelta(days=local_today.weekday())
    day = local_monday + timedelta(days=DAYS.index(slot["day"]))

    def to_min(hhmm: str) -> int:
        h, m = _parse_hhmm(hhmm)
        dt = datetime.combine(day, time(), tz) + timedelta(hours=h, minutes=m)
        return int((dt.astimezone(UTC) - anchor).total_seconds() // 60)

    return to_min(slot["start"]), to_min(slot["end"])


def overlap_minutes(a: tuple[int, int], b: tuple[int, int]) -> int:
    best = 0
    for shift in (-WEEK_MIN, 0, WEEK_MIN):
        best = max(best, min(a[1], b[1] + shift) - max(a[0], b[0] + shift))
    return max(0, best)


def free_for(
    v_slots: list[dict], v_tz: ZoneInfo, window: dict, s_tz: ZoneInfo, need: int, ref: datetime
) -> bool:
    """True if any volunteer slot overlaps the window by at least `need` minutes."""
    w = slot_to_utc_minutes(window, s_tz, ref)
    need = min(need, w[1] - w[0])
    return any(overlap_minutes(slot_to_utc_minutes(s, v_tz, ref), w) >= need for s in v_slots if s)


# ---------- interests ----------

STOPWORDS = {"and", "the", "of", "a", "an", "to", "in", "on", "with", "for", "about"}


def _tokens(items: list[str]) -> Counter:
    words = re.findall(r"[a-zäöüß]+", " ".join(items).lower())
    out = Counter()
    for w in words:
        if w in STOPWORDS:
            continue
        if len(w) > 4 and w.endswith("s"):
            w = w[:-1]
        out[w] += 1
    return out


def interest_sim(a: list[str], b: list[str]) -> float:
    """Bag-of-words cosine. Deterministic and dependency-free; embeddings are a later swap."""
    ta, tb = _tokens(a), _tokens(b)
    if not ta or not tb:
        return 0.0
    dot = sum(ta[k] * tb[k] for k in ta)
    return dot / (
        math.sqrt(sum(v * v for v in ta.values())) * math.sqrt(sum(v * v for v in tb.values()))
    )


def shared_interests(volunteer: list[str], senior: list[str]) -> list[str]:
    senior_tokens = set(_tokens(senior))
    return [i for i in volunteer if set(_tokens([i])) & senior_tokens]


# ---------- distance and access ----------


def distance_km(a: tuple[float | None, float | None], b: tuple[float | None, float | None]):
    if None in a or None in b:
        return None
    lat1, lon1, lat2, lon2 = map(math.radians, (*a, *b))
    h = (
        math.sin((lat2 - lat1) / 2) ** 2
        + math.cos(lat1) * math.cos(lat2) * math.sin((lon2 - lon1) / 2) ** 2
    )
    return 6371 * 2 * math.asin(math.sqrt(h))


def covered_needs(skills: list[str], needs: list[str]) -> list[str]:
    table = CONFIG["access_skills"]
    return [n for n in needs if set(table.get(n, [])) & set(skills)]


# ---------- filters, score, reason ----------


@dataclass
class Candidate:
    volunteer: Volunteer
    score: float
    reason: str
    breakdown: dict = field(default_factory=dict)
    distance_km: float | None = None


def task_point(req: Request, senior: Senior) -> tuple[float | None, float | None]:
    if req.lat is not None and req.lon is not None:
        return req.lat, req.lon
    return senior.lat, senior.lon


def is_in_person(req: Request) -> bool:
    return req.mode == "in_person"


def needs_verified(req: Request) -> bool:
    return req.requires_verified or is_in_person(req)


def check_filters(
    v: Volunteer, senior: Senior, req: Request, radius_km: float, ref: datetime
) -> str | None:
    """Return why the volunteer is dropped, or None if they pass."""
    if req.language not in v.languages or req.language not in senior.languages:
        return "language"
    if not v.verified and needs_verified(req):
        return "unverified"
    if not free_for(
        v.availability,
        tz_for(v.country),
        req.time_window,
        tz_for(senior.country),
        req.duration_minutes,
        ref,
    ):
        return "availability"
    if is_in_person(req):
        d = distance_km((v.lat, v.lon), task_point(req, senior))
        if d is None or d > radius_km:
            return "distance"
    return None


def score_candidate(
    v: Volunteer, senior: Senior, req: Request, met_before: bool, radius_km: float, ref: datetime
) -> Candidate:
    w = M["weights"]
    interest = interest_sim(v.interests, senior.interests)
    continuity = 1.0 if met_before else 0.0
    s_tz, v_tz = tz_for(senior.country), tz_for(v.country)
    need = req.duration_minutes
    free_task = free_for(v.availability, v_tz, req.time_window, s_tz, need, ref)
    slots = senior.availability
    share = (
        sum(free_for(v.availability, v_tz, x, s_tz, need, ref) for x in slots) / len(slots)
        if slots
        else float(free_task)
    )
    overlap = 0.5 * free_task + 0.5 * share
    needs = senior.accessibility_needs
    covered = covered_needs(v.skills, needs)
    access = len(covered) / len(needs) if needs else 0.0
    km = None
    dist = 0.0
    if is_in_person(req):
        km = distance_km((v.lat, v.lon), task_point(req, senior)) or 0.0
        dist = min(km / radius_km, 1.0) if radius_km else 0.0

    score = (
        w["interest"] * interest
        + w["continuity"] * continuity
        + w["overlap"] * overlap
        + w["access"] * access
        - w["distance"] * dist
    )
    breakdown = {
        "interest": round(interest, 3),
        "continuity": continuity,
        "overlap": round(overlap, 3),
        "access": round(access, 3),
        "distance": round(dist, 3),
    }
    reason = build_reason(v, senior, req, free_task, covered, km)
    return Candidate(v, round(score, 3), reason, breakdown, km)


def build_reason(
    v: Volunteer,
    senior: Senior,
    req: Request,
    free: bool,
    covered: list[str],
    km: float | None,
) -> str:
    """One plain line, e.g. "Speaks Swahili, likes football, free Thursdays"."""
    parts = [f"speaks {req.language}"]
    likes = shared_interests(v.interests, senior.interests)[: M["max_reason_interests"]]
    if likes:
        parts.append("likes " + " and ".join(likes))
    day = req.time_window.get("day")
    if free and day in DAY_NAMES:
        parts.append(f"free {DAY_NAMES[day]}s")
    if covered:
        labels = CONFIG["need_labels"]
        parts.append("can help with " + " and ".join(labels.get(n, n) for n in covered))
    if km is not None:
        parts.append(f"{km:.0f} km away")
    text = ", ".join(parts)
    return text[0].upper() + text[1:]


# ---------- queries ----------


def visit_radius(db: DB, req: Request, senior: Senior) -> float:
    if req.radius_km:
        return req.radius_km
    coord = db.get(Coordinator, senior.coordinator_id)
    return coord.visit_radius_km if coord else M["default_visit_radius_km"]


def volunteers_met_well(db: DB, senior_id: int) -> set[int]:
    rows = db.exec(
        select(Session.volunteer_id).where(Session.senior_id == senior_id, Session.rating == "up")
    ).all()
    return set(rows)


def open_offer_counts(db: DB) -> dict[int, int]:
    rows = db.exec(
        select(Match.volunteer_id, func.count())
        .where(Match.status == "offered")
        .group_by(Match.volunteer_id)
    ).all()
    return {vid: n for vid, n in rows}


def senior_sessions_this_month(db: DB, senior_ids: list[int], now: datetime | None = None):
    now = now or datetime.now(UTC)
    start = datetime(now.year, now.month, 1, tzinfo=UTC)
    rows = db.exec(
        select(Session.senior_id, func.count())
        .where(col(Session.senior_id).in_(senior_ids), Session.started_at >= start)
        .group_by(Session.senior_id)
    ).all()
    counts = {sid: n for sid, n in rows}
    return {sid: counts.get(sid, 0) for sid in senior_ids}


def rank(db: DB, req: Request, now: datetime | None = None) -> list[Candidate]:
    """All volunteers who pass the hard filters, best first."""
    now = now or datetime.now(UTC)
    senior = db.get(Senior, req.senior_id)
    radius = visit_radius(db, req, senior)
    met = volunteers_met_well(db, senior.id)
    out = []
    for v in db.exec(select(Volunteer)).all():
        if check_filters(v, senior, req, radius, now) is None:
            out.append(score_candidate(v, senior, req, v.id in met, radius, now))
    out.sort(key=lambda c: (-c.score, c.volunteer.id))
    return out


def create_offers(
    db: DB, req: Request, now: datetime | None = None, exclude: set[int] | None = None
) -> list[Match]:
    """Offer the request to the top volunteers, respecting the open-offer cap."""
    existing = db.exec(select(Match).where(Match.request_id == req.id)).all()
    already = {m.volunteer_id for m in existing} | (exclude or set())
    slots = M["offers_per_request"] - sum(m.status == "offered" for m in existing)
    counts = open_offer_counts(db)
    created = []
    for c in rank(db, req, now):
        if slots <= 0:
            break
        vid = c.volunteer.id
        if vid in already or counts.get(vid, 0) >= M["max_open_offers"]:
            continue
        m = Match(
            request_id=req.id,
            volunteer_id=vid,
            score=c.score,
            reason=c.reason,
            breakdown=c.breakdown,
        )
        db.add(m)
        created.append(m)
        slots -= 1
    db.commit()
    for m in created:
        db.refresh(m)
    return created
