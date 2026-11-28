from collections import Counter, defaultdict

from sqlmodel import Session as DB
from sqlmodel import select

from app import ledger
from app.config import CONFIG
from app.db import engine
from app.models import CreditLedger, Match, Redemption, Reward, Session, Volunteer
from app.seed import reset_and_seed


def snapshot():
    counts = reset_and_seed()
    with DB(engine) as db:
        rows = db.exec(select(CreditLedger).order_by(CreditLedger.id)).all()
        names = [v.name for v in db.exec(select(Volunteer).order_by(Volunteer.id)).all()]
        return counts, [(r.volunteer_id, r.amount, r.kind) for r in rows], names


def test_seed_is_deterministic_and_fast():
    a, rows_a, names_a = snapshot()
    b, rows_b, names_b = snapshot()
    assert rows_a == rows_b and names_a == names_b
    assert {k: v for k, v in a.items() if k != "seconds"} == {
        k: v for k, v in b.items() if k != "seconds"
    }
    assert a["seconds"] < 5


def test_seed_volume(seeded_db):
    db = seeded_db
    sessions = db.exec(select(Session)).all()
    assert 600 <= len(sessions) <= 900
    assert len(db.exec(select(Volunteer)).all()) == 150
    ratings = Counter(s.rating for s in sessions)
    assert ratings["up"] / len(sessions) > 0.85
    assert ratings["down"] > 0
    assert {"call", "visit", "event"} <= {s.type for s in sessions}
    reds = db.exec(select(Redemption)).all()
    assert 40 <= len(reds) <= 60
    rewards = db.exec(select(Reward)).all()
    assert {r.reward_id for r in reds} == {r.id for r in rewards}


def test_seeded_ledger_follows_rules(seeded_db):
    db = seeded_db
    rows = db.exec(select(CreditLedger)).all()
    week = defaultdict(int)
    for r in rows:
        if r.amount > 0:
            week[(r.volunteer_id, ledger.week_bounds(r.created_at)[0])] += r.amount
    assert max(week.values()) <= CONFIG["credits"]["weekly_cap"]
    assert any(r.kind == "bonus" for r in rows)
    sessions = {s.id: s for s in db.exec(select(Session)).all()}
    assert all(sessions[r.session_id].rating == "up" for r in rows if r.session_id)
    for vid in {r.volunteer_id for r in rows}:
        assert ledger.balance(db, vid) >= 0


def test_open_offers_skip_amani(seeded_db):
    db = seeded_db
    amani = db.exec(select(Volunteer).where(Volunteer.name == "Amani")).one()
    offered = db.exec(select(Match).where(Match.status == "offered")).all()
    assert offered
    assert all(m.volunteer_id != amani.id for m in offered)
