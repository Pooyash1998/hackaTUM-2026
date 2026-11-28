from datetime import UTC, datetime

from sqlmodel import Session as DB

from app import tasks
from app.models import Coordinator, Match, Request, Senior, Session, Sponsor, Volunteer

THU = {"day": "thu", "start": "14:00", "end": "17:00"}


def coordinator(db: DB, **kw) -> Coordinator:
    c = Coordinator(
        **{"name": "C", "organisation": "Org", "country": "Kenya", "visit_radius_km": 25, **kw}
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return c


def sponsor(db: DB, budget: int = 10000) -> Sponsor:
    s = Sponsor(name="IMC", budget_credits=budget)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


def senior(db: DB, coord: Coordinator, **kw) -> Senior:
    data = {
        "first_name": "Grace",
        "country": "Kenya",
        "city": "Kiambu",
        "lat": -1.171,
        "lon": 36.835,
        "languages": ["Swahili"],
        "interests": ["football", "gardening"],
        "accessibility_needs": [],
        "availability": [THU],
        "coordinator_id": coord.id,
        "consent_recorded": True,
        **kw,
    }
    s = Senior(**data)
    db.add(s)
    db.commit()
    db.refresh(s)
    return s


def volunteer(db: DB, **kw) -> Volunteer:
    data = {
        "name": "Amani",
        "age": 20,
        "country": "Germany",
        "city": "Munich",
        "lat": 48.137,
        "lon": 11.575,
        "languages": ["Swahili", "German"],
        "interests": ["football", "music"],
        "availability": [{"day": "thu", "start": "13:00", "end": "18:00"}],
        "verified": False,
        "skills": [],
        **kw,
    }
    v = Volunteer(**data)
    db.add(v)
    db.commit()
    db.refresh(v)
    return v


CATEGORY_FOR = {"call": "chat", "visit": "visit", "event": "event"}


def request(db: DB, sen: Senior, **kw) -> Request:
    """A task. `type` picks a matching category (call -> chat, visit, event)."""
    kind = kw.pop("type", "call")
    data = {
        "senior_id": sen.id,
        "category": CATEGORY_FOR[kind],
        "mode": "",
        "duration_minutes": 0,
        "language": "Swahili",
        "time_window": THU,
        **kw,
    }
    r = tasks.apply_defaults(Request(**data), sen)
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


def session(
    db: DB, vol: Volunteer, sen: Senior, when: datetime | None = None, rating=None, kind="call"
) -> Session:
    """A finished session with its request and match."""
    when = when or datetime.now(UTC)
    req = request(db, sen, type=kind, status="done")
    m = Match(request_id=req.id, volunteer_id=vol.id, score=1, reason="x", status="accepted")
    db.add(m)
    db.commit()
    db.refresh(m)
    s = Session(
        match_id=m.id,
        request_id=req.id,
        volunteer_id=vol.id,
        senior_id=sen.id,
        type=req.type,
        started_at=when,
        ended_at=when,
        rating=rating,
    )
    db.add(s)
    db.commit()
    db.refresh(s)
    return s
