from datetime import UTC, datetime, timedelta

import pytest
from sqlmodel import select

from app import ledger
from app.config import CONFIG
from app.models import CreditLedger, Reward, Senior, Volunteer
from tests import factories as f

C = CONFIG["credits"]
CALL = CONFIG["categories"]["chat"]["credits"]


def setup_pair(db):
    coord = f.coordinator(db)
    sp = f.sponsor(db)
    return f.senior(db, coord), f.volunteer(db), sp


def confirm_up(db, vol, sen, when, kind="call"):
    s = f.session(db, vol, sen, when=when, rating="up", kind=kind)
    award = ledger.award_session(db, s, now=when)
    db.commit()
    return award


def test_balance_is_sum_of_rows(db):
    sen, vol, sp = setup_pair(db)
    now = datetime.now(UTC)
    confirm_up(db, vol, sen, now - timedelta(weeks=2))
    confirm_up(db, vol, sen, now - timedelta(weeks=1))
    rows = db.exec(select(CreditLedger).where(CreditLedger.volunteer_id == vol.id)).all()
    assert ledger.balance(db, vol.id) == sum(r.amount for r in rows) == 2 * CALL
    assert all(r.sponsor_id == sp.id for r in rows)


def test_weekly_cap(db):
    sen, vol, _ = setup_pair(db)
    when = datetime.now(UTC)
    awards = [confirm_up(db, vol, sen, when, kind="visit") for _ in range(5)]  # 5 x 30
    assert ledger.earned_in_week(db, vol.id, when) == C["weekly_cap"]
    assert ledger.balance(db, vol.id) == C["weekly_cap"]
    assert awards[3].capped and awards[3].total == 10
    assert awards[4].total == 0
    # next week the cap resets
    confirm_up(db, vol, sen, when + timedelta(weeks=1))
    assert ledger.balance(db, vol.id) == C["weekly_cap"] + CALL


def test_continuity_bonus_after_four_weekly_sessions(db):
    sen, vol, _ = setup_pair(db)
    start = datetime.now(UTC) - timedelta(weeks=4)
    bonuses = [confirm_up(db, vol, sen, start + timedelta(weeks=i)).bonus for i in range(4)]
    assert bonuses == [False, False, False, True]
    assert ledger.balance(db, vol.id) == 4 * CALL + C["continuity_bonus"]
    # same week again does not add another bonus
    assert not confirm_up(db, vol, sen, start + timedelta(weeks=3)).bonus


def test_no_credits_on_thumbs_down(client):
    vid, sid = _start_grace_session(client)
    res = client.post(f"/sessions/{sid}/confirm", json={"rating": "down"}).json()
    assert res["credits_awarded"] == 0
    assert res["ledger_rows"] == []
    assert res["session"]["status"] == "flagged"
    wallet = client.get(f"/volunteers/{vid}/wallet").json()
    assert all(r["session_id"] != sid for r in wallet["rows"])
    # cannot confirm twice
    assert client.post(f"/sessions/{sid}/confirm", json={"rating": "up"}).status_code == 409


def test_redemption_fails_on_insufficient_balance(db):
    sen, vol, sp = setup_pair(db)
    reward = Reward(name="Laptop", credit_price=600, sponsor_id=sp.id, stock=1)
    db.add(reward)
    db.commit()
    confirm_up(db, vol, sen, datetime.now(UTC))
    with pytest.raises(ledger.LedgerError) as err:
        ledger.redeem(db, vol.id, reward.id)
    assert err.value.status_code == 400
    assert ledger.balance(db, vol.id) == CALL


def test_redemption_writes_negative_row(seeded_db):
    db = seeded_db
    amani = db.exec(select(Volunteer).where(Volunteer.name == "Amani")).one()
    data = db.exec(select(Reward).where(Reward.name == "Mobile data bundle")).one()
    before, stock = ledger.balance(db, amani.id), data.stock
    red, row = ledger.redeem(db, amani.id, data.id)
    db.commit()
    assert row.amount == -data.credit_price and row.kind == "redeem"
    assert ledger.balance(db, amani.id) == before - data.credit_price
    assert db.get(Reward, data.id).stock == stock - 1


def test_api_redemption_insufficient_balance(client):
    new = {"name": "Newbie", "age": 19, "country": "Kenya", "languages": ["Swahili"]}
    broke = client.post("/volunteers", json=new).json()
    laptop = next(r for r in client.get("/rewards").json() if r["name"] == "Laptop")
    res = client.post("/redemptions", json={"volunteer_id": broke["id"], "reward_id": laptop["id"]})
    assert res.status_code == 400
    assert "Not enough credits" in res.json()["detail"]


def test_seeded_history_balance(seeded_db):
    db = seeded_db
    amani = db.exec(select(Volunteer).where(Volunteer.name == "Amani")).one()
    grace = db.exec(select(Senior).where(Senior.first_name == "Grace")).one()
    # 3 earlier weekly calls with Grace; the live 4th adds 10 + 40 bonus = tablet price
    assert ledger.balance(db, amani.id) == 250
    assert ledger.pair_weeks(db, amani.id, grace.id) == 3
    assert ledger.pair_bonuses(db, amani.id, grace.id) == 0
    assert ledger.earned_in_week(db, amani.id) == 0


def _start_grace_session(client):
    grace = next(s for s in client.get("/seniors").json() if s["first_name"] == "Grace")
    body = {
        "senior_id": grace["id"],
        "type": "call",
        "language": "Swahili",
        "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
    }
    match = client.post("/requests", json=body).json()["matches"][0]
    client.post(f"/matches/{match['id']}/accept")
    sess = client.post("/sessions", json={"match_id": match["id"]}).json()
    client.post(f"/sessions/{sess['id']}/end")
    return match["volunteer_id"], sess["id"]
