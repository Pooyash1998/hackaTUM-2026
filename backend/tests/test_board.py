"""Task board: ranking, locking, claiming and coordinator approval."""

from datetime import UTC, datetime, timedelta

from app.config import CONFIG
from app.schemas import room_name


def find(rows, key, value):
    return next(r for r in rows if r[key] == value)


def vol(client, name):
    return find(client.get("/volunteers").json(), "name", name)


def board(client, vid, category=None):
    q = f"?category={category}" if category else ""
    return client.get(f"/volunteers/{vid}/board{q}").json()


def test_categories(client):
    cats = client.get("/categories").json()
    assert [c["key"] for c in cats] == list(CONFIG["categories"])
    chat = cats[0]
    assert chat == {
        "key": "chat",
        "label": "Video or phone chat",
        "credits": 10,
        "mode": "remote",
        "duration_minutes": 30,
        "requires_verified": False,
        "safety_note": chat["safety_note"],
    }
    assert find(cats, "key", "evening")["credits"] == 40


def test_grace_chat_is_amanis_top_card(client):
    amani = vol(client, "Amani")
    top = board(client, amani["id"])["tasks"][0]
    assert top["senior_first_name"] == "Grace"
    assert top["category"] == "chat"
    assert top["regular"] is True and top["eligible"] is True
    assert top["reason"] == "Speaks Swahili, likes football, free Thursdays"
    assert top["distance_km"] is None


def test_board_hides_tasks_without_shared_language(client):
    for name in ("Amani", "Lukas"):
        v = vol(client, name)
        tasks = board(client, v["id"])["tasks"]
        assert tasks
        assert all(t["language"] in v["languages"] for t in tasks)


def test_board_locks_in_person_for_unverified(client):
    amani = vol(client, "Amani")
    tasks = board(client, amani["id"])["tasks"]
    in_person = [t for t in tasks if t["mode"] == "in_person"]
    assert in_person
    assert all(not t["eligible"] for t in in_person)
    assert {t["locked_reason"] for t in in_person} == {"Verified volunteers only"}
    # locked cards come last
    first_locked = next(i for i, t in enumerate(tasks) if not t["eligible"])
    assert all(not t["eligible"] for t in tasks[first_locked:])


def test_board_category_filter_and_counts(client):
    amani = vol(client, "Amani")
    full = board(client, amani["id"])
    counts = {c["key"]: c["count"] for c in full["categories"]}
    assert sum(counts.values()) == len(full["tasks"])
    reading = board(client, amani["id"], "reading")
    assert {t["category"] for t in reading["tasks"]} == {"reading"}
    assert len(reading["tasks"]) == counts["reading"]


def test_claim_remote_is_booked(client):
    amani = vol(client, "Amani")
    task = board(client, amani["id"])["tasks"][0]
    m = client.post(f"/requests/{task['id']}/claim", json={"volunteer_id": amani["id"]}).json()
    assert m["status"] == "accepted" and m["state"] == "booked"
    assert m["task"]["status"] == "claimed"
    assert all(t["id"] != task["id"] for t in board(client, amani["id"])["tasks"])
    mine = client.get(f"/volunteers/{amani['id']}/tasks").json()
    assert mine[0]["id"] == m["id"] and mine[0]["state"] == "booked"
    # someone else is too late
    other = vol(client, "Brian")
    late = client.post(f"/requests/{task['id']}/claim", json={"volunteer_id": other["id"]})
    assert late.status_code == 409


def test_claim_in_person_unverified_is_forbidden(client):
    amani = vol(client, "Amani")
    locked = next(t for t in board(client, amani["id"])["tasks"] if not t["eligible"])
    res = client.post(f"/requests/{locked['id']}/claim", json={"volunteer_id": amani["id"]})
    assert res.status_code == 403
    assert "verified" in res.json()["detail"]


def eligible_in_person(client, v):
    return [
        t for t in board(client, v["id"])["tasks"] if t["mode"] == "in_person" and t["eligible"]
    ]


def test_in_person_approval_session_and_credits(client):
    lukas = vol(client, "Lukas")
    task = eligible_in_person(client, lukas)[0]
    cap_left = client.get(f"/volunteers/{lukas['id']}/wallet").json()["cap_remaining"]

    m = client.post(f"/requests/{task['id']}/claim", json={"volunteer_id": lukas["id"]}).json()
    assert m["status"] == "pending_approval"
    approvals = client.get(f"/coordinators/{task['coordinator_id']}/approvals").json()
    row = find(approvals, "id", m["id"])
    assert row["volunteer"]["name"] == "Lukas" and row["volunteer"]["verified"] is True
    assert {"sessions_done", "visits_done", "thumbs_up_rate"} <= set(row["volunteer"])

    # no session before approval
    assert client.post("/sessions", json={"match_id": m["id"]}).status_code == 409
    approved = client.post(f"/matches/{m['id']}/approve").json()
    assert approved["status"] == "accepted" and approved["state"] == "booked"

    sess = client.post("/sessions", json={"match_id": m["id"]}).json()
    assert sess["jitsi_url"] is None
    client.post(f"/sessions/{sess['id']}/end")
    conf = client.post(f"/sessions/{sess['id']}/confirm", json={"rating": "up"}).json()
    assert conf["ledger_rows"][0]["kind"] == "earn"
    assert conf["ledger_rows"][0]["amount"] == min(task["credits"], cap_left)
    done = find(client.get(f"/volunteers/{lukas['id']}/tasks").json(), "id", m["id"])
    assert done["state"] == "done"


def test_reject_reopens_the_task(client):
    lukas = vol(client, "Lukas")
    task = eligible_in_person(client, lukas)[0]
    m = client.post(f"/requests/{task['id']}/claim", json={"volunteer_id": lukas["id"]}).json()
    rejected = client.post(f"/matches/{m['id']}/reject").json()
    assert rejected["status"] == "rejected"
    assert rejected["task"]["status"] == "open"
    assert any(t["id"] == task["id"] for t in board(client, lukas["id"])["tasks"])
    again = client.post(f"/requests/{task['id']}/claim", json={"volunteer_id": lukas["id"]})
    assert again.status_code == 409


def test_seeded_approvals_waiting(client):
    weber = find(client.get("/seniors").json(), "display_name", "Herr Weber")
    approvals = client.get(f"/coordinators/{weber['coordinator_id']}/approvals").json()
    titles = {a["title"] for a in approvals}
    assert "Help Herbert hang his Christmas lights" in titles


def test_post_task_with_new_fields(client):
    jena = find(client.get("/seniors").json(), "first_name", "Jena")
    start = (datetime.now(UTC) + timedelta(days=2)).replace(microsecond=0)
    res = client.post(
        "/requests",
        json={
            "senior_id": jena["id"],
            "category": "tech",
            "title": "Help Jena set up her new tablet",
            "description": "Her daughter bought it, Jena wants to video call her sister.",
            "starts_at": start.isoformat(),
        },
    )
    assert res.status_code == 200
    task = res.json()["request"]
    assert task["credits"] == 20 and task["mode"] == "remote"
    assert task["duration_minutes"] == 45 and task["requires_verified"] is False
    assert task["city"] == "Berlin" and task["status"] == "open"
    bad = client.post(
        "/requests",
        json={"senior_id": jena["id"], "category": "nursing", "starts_at": start.isoformat()},
    )
    assert bad.status_code == 400


def test_demo_arc_from_the_board(client):
    amani = vol(client, "Amani")
    grace_chat = board(client, amani["id"])["tasks"][0]
    m = client.post(f"/requests/{grace_chat['id']}/claim", json={"volunteer_id": amani["id"]})
    sess = client.post("/sessions", json={"match_id": m.json()["id"]}).json()
    assert sess["jitsi_url"] == f"https://meet.jit.si/{room_name(sess['id'])}"
    assert len(room_name(sess["id"])) > 20
    client.post(f"/sessions/{sess['id']}/end")
    conf = client.post(f"/sessions/{sess['id']}/confirm", json={"rating": "up"}).json()
    assert conf["credits_awarded"] == 50 and conf["bonus_awarded"] is True
    tablet = find(client.get("/rewards").json(), "name", "Tablet")
    assert conf["balance"] == tablet["credit_price"] == 300
