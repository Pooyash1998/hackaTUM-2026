"""The demo loop end to end through the HTTP API."""

from app.schemas import room_name


def find(rows, key, value):
    return next(r for r in rows if r[key] == value)


def test_full_loop(client):
    grace = find(client.get("/seniors").json(), "first_name", "Grace")
    amani = find(client.get("/volunteers").json(), "name", "Amani")
    imc = find(client.get("/sponsors").json(), "name", "IMC")
    coord_id = grace["coordinator_id"]
    dash_before = client.get(f"/sponsors/{imc['id']}/dashboard").json()
    wallet_before = client.get(f"/volunteers/{amani['id']}/wallet").json()

    # coordinator posts a request
    res = client.post(
        "/requests",
        json={
            "senior_id": grace["id"],
            "type": "call",
            "language": "Swahili",
            "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
            "note": "Swahili chat, she loves football",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["request"]["status"] == "open"
    top = body["matches"][0]
    assert top["volunteer_id"] == amani["id"]
    assert top["reason"] == "Speaks Swahili, likes football, free Thursdays"

    # volunteer sees it in the inbox with senior details embedded
    inbox = client.get(f"/volunteers/{amani['id']}/matches").json()
    offer = find(inbox, "id", top["id"])
    assert offer["senior_first_name"] == "Grace"
    assert offer["senior_country"] == "Kenya"
    assert offer["request_type"] == "call"
    assert offer["time_window"]["day"] == "thu"

    # accept closes the other offers
    accepted = client.post(f"/matches/{top['id']}/accept").json()
    assert accepted["status"] == "accepted"
    others = client.get(f"/requests/{body['request']['id']}").json()["matches"]
    assert {m["status"] for m in others if m["id"] != top["id"]} <= {"closed"}

    # call
    sess = client.post("/sessions", json={"match_id": top["id"]}).json()
    assert sess["jitsi_url"] == f"https://meet.jit.si/{room_name(sess['id'])}"
    assert len(room_name(sess["id"])) > 20
    assert sess["status"] == "live"
    assert client.post("/sessions", json={"match_id": top["id"]}).json()["id"] == sess["id"]
    loaded = client.get(f"/sessions/{sess['id']}").json()
    assert loaded["senior_first_name"] == "Grace"
    ended = client.post(f"/sessions/{sess['id']}/end").json()
    assert ended["status"] == "ended" and ended["ended_at"]

    # coordinator sees it awaiting confirmation and confirms
    pending = client.get(f"/coordinators/{coord_id}/sessions").json()
    assert pending[0]["id"] == sess["id"]  # newest first, other seeded calls follow
    wrong = client.post(
        f"/sessions/{sess['id']}/confirm", json={"rating": "up", "coordinator_id": coord_id + 1}
    )
    assert wrong.status_code == 403
    conf = client.post(
        f"/sessions/{sess['id']}/confirm", json={"rating": "up", "coordinator_id": coord_id}
    ).json()
    # 4th weekly call with Grace: call credits plus the continuity bonus
    assert conf["credits_awarded"] == 50
    assert conf["bonus_awarded"] is True
    assert [r["kind"] for r in conf["ledger_rows"]] == ["earn", "bonus"]
    assert all(r["sponsor_id"] == imc["id"] for r in conf["ledger_rows"])
    assert sess["id"] not in [
        x["id"] for x in client.get(f"/coordinators/{coord_id}/sessions").json()
    ]

    # wallet +10
    wallet = client.get(f"/volunteers/{amani['id']}/wallet").json()
    assert wallet["balance"] == wallet_before["balance"] + 50
    assert wallet["rows"][0]["session_id"] == sess["id"]

    # the done request leaves the inbox
    assert all(
        m["id"] != top["id"] for m in client.get(f"/volunteers/{amani['id']}/matches").json()
    )

    # redeem a tablet
    tablet = find(client.get("/rewards").json(), "name", "Tablet")
    red = client.post("/redemptions", json={"volunteer_id": amani["id"], "reward_id": tablet["id"]})
    assert red.status_code == 200
    assert wallet["balance"] == tablet["credit_price"]
    assert red.json()["balance_after"] == 0

    # sponsor dashboard moved
    dash = client.get(f"/sponsors/{imc['id']}/dashboard").json()
    assert dash["credits_funded"] == dash_before["credits_funded"] + 50
    assert abs(dash["hours_of_company"] - dash_before["hours_of_company"] - 0.5) < 0.01
    assert dash["sessions_confirmed"] == dash_before["sessions_confirmed"] + 1
    assert dash["seniors_reached"] == dash_before["seniors_reached"]  # Grace was reached before
    assert dash["rewards_redeemed"] == dash_before["rewards_redeemed"] + 1
    tablets = find(dash["rewards_by_type"], "name", "Tablet")["count"]
    assert tablets == find(dash_before["rewards_by_type"], "name", "Tablet")["count"] + 1


def test_unverified_cannot_accept_visit(client):
    amani = find(client.get("/volunteers").json(), "name", "Amani")
    weber = find(client.get("/seniors").json(), "display_name", "Herr Weber")
    res = client.post(
        "/requests",
        json={
            "senior_id": weber["id"],
            "type": "visit",
            "language": "German",
            "time_window": {"day": "thu", "start": "13:00", "end": "17:00"},
        },
    ).json()
    assert all(m["volunteer_id"] != amani["id"] for m in res["matches"])


def test_decline_refills_offers(client):
    grace = find(client.get("/seniors").json(), "first_name", "Grace")
    body = {
        "senior_id": grace["id"],
        "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
    }
    res = client.post("/requests", json=body).json()
    assert res["request"]["language"] == "Swahili"
    first = res["matches"][0]
    declined = client.post(f"/matches/{first['id']}/decline").json()
    assert declined["status"] == "declined"
    assert client.post(f"/matches/{first['id']}/accept").status_code == 409


def test_admin_reset_and_health(client):
    assert client.get("/health").json() == {"status": "ok"}
    res = client.post("/admin/reset").json()
    assert res["ok"] and res["counts"]["volunteers"] == 150
    assert len(client.get("/coordinators").json()) == 8


def test_validation(client):
    coord = client.get("/coordinators").json()[0]
    senior = {
        "first_name": "Test",
        "country": "Kenya",
        "languages": ["Swahili"],
        "coordinator_id": coord["id"],
        "consent_recorded": False,
    }
    assert client.post("/seniors", json=senior).status_code == 400
    senior["consent_recorded"] = True
    assert client.post("/seniors", json=senior).status_code == 200
    vol = {"name": "Kid", "age": 16, "country": "Kenya", "languages": ["Swahili"]}
    assert client.post("/volunteers", json=vol).status_code == 400
