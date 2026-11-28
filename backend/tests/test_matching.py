from datetime import UTC, datetime

from sqlmodel import select

from app import matching
from app.config import CONFIG
from app.models import Match, Senior, Volunteer
from tests import factories as f

WINTER = datetime(2026, 11, 26, 12, tzinfo=UTC)  # Berlin UTC+1, Nairobi UTC+3
SUMMER = datetime(2026, 7, 16, 12, tzinfo=UTC)  # Berlin UTC+2


def names(cands):
    return [c.volunteer.name for c in cands]


def test_language_is_a_hard_filter(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    f.volunteer(db, name="Amani")
    f.volunteer(db, name="Lukas", languages=["German", "English"])
    req = f.request(db, grace)
    assert names(matching.rank(db, req, WINTER)) == ["Amani"]


def test_unverified_volunteers_get_calls_only(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    near = {"country": "Kenya", "city": "Nairobi", "lat": -1.286, "lon": 36.817}
    free = [{"day": "thu", "start": "13:00", "end": "18:00"}]
    f.volunteer(db, name="Unverified", verified=False, availability=free, **near)
    f.volunteer(db, name="Verified", verified=True, availability=free, **near)
    visit = f.request(db, grace, type="visit")
    assert names(matching.rank(db, visit, WINTER)) == ["Verified"]
    call = f.request(db, grace, type="call")
    assert set(names(matching.rank(db, call, WINTER))) == {"Unverified", "Verified"}


def test_visits_respect_radius(db):
    coord = f.coordinator(db, visit_radius_km=25)
    grace = f.senior(db, coord)
    f.volunteer(db, name="Munich", verified=True)  # thousands of km away
    req = f.request(db, grace, type="visit")
    assert matching.rank(db, req, WINTER) == []


def test_availability_converts_time_zones():
    berlin, nairobi = matching.tz_for("Germany"), matching.tz_for("Kenya")
    free = [{"day": "thu", "start": "13:00", "end": "18:00"}]
    # Nairobi 14-17 is Berlin 12-15 in winter: 2h overlap
    window = {"day": "thu", "start": "14:00", "end": "17:00"}
    assert matching.free_for(free, berlin, window, nairobi, 30, WINTER)
    # Nairobi 09-11 is Berlin 07-09: no overlap
    early = {"day": "thu", "start": "09:00", "end": "11:00"}
    assert not matching.free_for(free, berlin, early, nairobi, 30, WINTER)
    # Nairobi 14:00-15:30 is Berlin 12:00-13:30 in winter (30 min), 13:00-14:30 in summer
    tight = {"day": "thu", "start": "14:00", "end": "15:30"}
    assert matching.free_for(free, berlin, tight, nairobi, 30, WINTER)
    assert not matching.free_for(free, berlin, tight, nairobi, 60, WINTER)
    assert matching.free_for(free, berlin, tight, nairobi, 60, SUMMER)


def test_availability_filter_drops_busy_volunteers(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    f.volunteer(db, name="Weekend", availability=[{"day": "sat", "start": "09:00", "end": "13:00"}])
    assert matching.rank(db, f.request(db, grace), WINTER) == []


def test_continuity_boost_wins(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    f.volunteer(db, name="New", interests=["football", "gardening"])
    old = f.volunteer(db, name="Old", interests=["chess"])
    f.session(db, old, grace, rating="up")
    ranked = matching.rank(db, f.request(db, grace), WINTER)
    assert names(ranked) == ["Old", "New"]
    assert ranked[0].breakdown["continuity"] == 1.0
    assert ranked[0].reason.startswith("Met Grace before")


def test_badly_rated_session_gives_no_continuity(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    v = f.volunteer(db)
    f.session(db, v, grace, rating="down")
    assert matching.rank(db, f.request(db, grace), WINTER)[0].breakdown["continuity"] == 0.0


def test_reason_string(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    f.volunteer(db)
    cand = matching.rank(db, f.request(db, grace), WINTER)[0]
    assert cand.reason == "Speaks Swahili, likes football, free Thursdays"


def test_reason_mentions_access_skill(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord, accessibility_needs=["poor_eyesight"])
    f.volunteer(db, skills=["low_vision_support"])
    cand = matching.rank(db, f.request(db, grace), WINTER)[0]
    assert cand.reason.endswith("can help with poor eyesight")
    assert cand.breakdown["access"] == 1.0


def test_interest_sim_is_deterministic():
    assert matching.interest_sim(["football"], ["football"]) == 1.0
    assert matching.interest_sim(["chess"], ["football"]) == 0.0
    a = matching.interest_sim(["football", "music"], ["football", "radio dramas"])
    assert 0 < a < 1
    assert a == matching.interest_sim(["football", "music"], ["football", "radio dramas"])


def test_max_open_offers_per_volunteer(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    f.volunteer(db)
    cap = CONFIG["matching"]["max_open_offers"]
    for _ in range(cap):
        assert len(matching.create_offers(db, f.request(db, grace), WINTER)) == 1
    req = f.request(db, grace)
    assert matching.create_offers(db, req, WINTER) == []
    assert req.status == "unmatched"


def test_offers_per_request_limit(db):
    coord = f.coordinator(db)
    grace = f.senior(db, coord)
    for i in range(6):
        f.volunteer(db, name=f"V{i}")
    created = matching.create_offers(db, f.request(db, grace), WINTER)
    assert len(created) == CONFIG["matching"]["offers_per_request"]


def test_amani_ranks_first_for_grace(seeded_db):
    db = seeded_db
    grace = db.exec(select(Senior).where(Senior.first_name == "Grace")).one()
    req = f.request(db, grace, type="call", language="Swahili")
    for ref in (WINTER, SUMMER, None):
        ranked = matching.rank(db, req, ref)
        assert ranked[0].volunteer.name == "Amani"
        assert (
            ranked[0].reason == "Met Grace before, speaks Swahili, likes football, free Thursdays"
        )
    offers = matching.create_offers(db, req)
    amani = db.exec(select(Volunteer).where(Volunteer.name == "Amani")).one()
    assert offers[0].volunteer_id == amani.id
    assert db.exec(select(Match).where(Match.request_id == req.id)).all()
