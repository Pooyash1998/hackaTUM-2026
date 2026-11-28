"""Deterministic demo data. Run `uv run python -m app.seed` to reset and seed.

Fixed random seed, so every run is the same. History dates are relative to now so it
always looks recent. Ledger rows follow the same rules as app/ledger.py and are bulk inserted.
"""

import random
import string
from collections import defaultdict
from datetime import UTC, datetime, time, timedelta
from time import perf_counter
from zoneinfo import ZoneInfo

from sqlmodel import Session as DB
from sqlmodel import SQLModel, select

from app import ledger, matching, tasks
from app import seed_data as D
from app.config import CONFIG, DAY_NAMES, DAYS
from app.db import engine, reset_db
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

SEED = 2026
WEEKS = 10
C = CONFIG["credits"]
BERLIN = ZoneInfo("Europe/Berlin")
NAIROBI = ZoneInfo("Africa/Nairobi")

REMOTE_MIX = [("chat", 70), ("reading", 15), ("tech", 8), ("letters", 7)]
IN_PERSON_MIX = [("visit", 50), ("walk", 25), ("errands", 15), ("household", 10)]
CATS = CONFIG["categories"]


def slot(day: str, start: str, end: str) -> dict:
    return {"day": day, "start": start, "end": end}


def country_of(city: str) -> str:
    return "Germany" if city in D.GERMANY else "Kenya"


def coordinator_id(city: str) -> int:
    return next(i for i, c in enumerate(D.COORDINATORS, start=1) if city in c[4])


def place(rng: random.Random, city: str) -> tuple[float, float]:
    lat, lon = D.CITIES[city]
    return round(lat + rng.uniform(-0.03, 0.03), 4), round(lon + rng.uniform(-0.03, 0.03), 4)


def gen_slots(rng: random.Random, n: int, starts: list[int]) -> list[dict]:
    days = sorted(rng.sample(DAYS, n), key=DAYS.index)
    out = []
    for d in days:
        h = rng.choice(starts)
        out.append(slot(d, f"{h:02d}:00", f"{h + 3:02d}:00"))
    return out


def unique_name(rng: random.Random, first: str, used: set[str]) -> str:
    name = first
    while name in used:
        name = f"{first} {rng.choice(string.ascii_uppercase)}."
    used.add(name)
    return name


# ---------- people ----------


def build_seniors(rng: random.Random) -> list[Senior]:
    rows = []
    for first, age, city, langs, interests, needs, avail in D.SENIORS:
        rows.append((first, age, city, langs, interests, needs, avail))
    for key, count in D.SENIOR_COUNTS.items():
        cities, langs, names, _ = D.GROUPS[key]
        for first in rng.sample(names, count):
            city = rng.choice(cities)
            extra = ["English"] if key in ("de", "ki", "luo") and rng.random() < 0.2 else []
            pool = D.INTERESTS_COMMON + (
                D.INTERESTS_DE if country_of(city) == "Germany" else D.INTERESTS_KE
            )
            r = rng.random()
            needs = [] if r < 0.45 else rng.sample(D.NEEDS[:4], 2 if r > 0.9 else 1)
            avail = gen_slots(rng, rng.choice([1, 1, 2]), [9, 10, 11, 14, 15, 16])
            rows.append(
                (first, rng.randint(70, 95), city, langs + extra, rng.sample(pool, 3), needs, avail)
            )
    out = []
    for i, (first, age, city, langs, interests, needs, avail) in enumerate(rows, start=1):
        lat, lon = place(rng, city)
        out.append(
            Senior(
                id=i,
                first_name=first,
                display_name=D.DISPLAY_NAMES.get(first, first),
                district=rng.choice(D.DISTRICTS.get(city, [""])),
                age=age,
                country=country_of(city),
                city=city,
                lat=lat,
                lon=lon,
                languages=langs,
                interests=interests,
                accessibility_needs=needs,
                availability=avail,
                coordinator_id=coordinator_id(city),
                consent_recorded=True,
            )
        )
    return out


def build_volunteers(rng: random.Random) -> list[Volunteer]:
    used = {v[0] for v in D.VOLUNTEERS}
    rows = list(D.VOLUNTEERS)
    for key, count in D.VOLUNTEER_COUNTS.items():
        cities, langs, _, names = D.GROUPS[key]
        for first in rng.sample(names, count):
            city = rng.choice(cities)
            extra = ["English"] if rng.random() < 0.9 else []
            if key == "sw" and rng.random() < 0.25:
                extra.append("Arabic")
            pool = D.INTERESTS_COMMON + D.INTERESTS_YOUNG
            avail = gen_slots(rng, rng.choice([1, 2, 2, 3]), [9, 10, 14, 15, 16, 17, 18])
            r = rng.random()
            skills = [] if r < 0.62 else rng.sample(D.SKILLS, 2 if r > 0.92 else 1)
            rows.append(
                (
                    unique_name(rng, first, used),
                    rng.randint(18, 28),
                    city,
                    langs + extra,
                    rng.sample(pool, 3),
                    avail,
                    rng.random() < 0.22,
                    skills,
                )
            )
    out = []
    for i, (name, age, city, langs, interests, avail, verified, skills) in enumerate(rows, 1):
        lat, lon = place(rng, city)
        out.append(
            Volunteer(
                id=i,
                name=name,
                age=age,
                country=country_of(city),
                city=city,
                lat=lat,
                lon=lon,
                languages=langs,
                interests=interests,
                availability=avail,
                verified=verified,
                skills=skills,
            )
        )
    return out


# ---------- history plan ----------


def plan_history(rng, now, seniors, volunteers):
    """List of (volunteer, senior, category, started_at, rating). rating None = awaiting confirm."""
    vol = {v.name: v for v in volunteers}
    sen = {s.first_name: s for s in seniors}
    amani, grace = vol["Amani"], sen["Grace"]
    monday = ledger.week_bounds(now)[0].date()

    def at(weeks_ago: int, day: int, hh: int, mm: int, tz: ZoneInfo) -> datetime:
        d = monday - timedelta(weeks=weeks_ago) + timedelta(days=day)
        return datetime.combine(d, time(hh, mm), tz).astimezone(UTC)

    cutoff = now - timedelta(hours=3)
    plan = []
    # demo arc: Amani ends at 250, and her 4th weekly call with Grace (live) adds 10 + 40 = 300
    for k in range(1, 11):
        plan.append((amani, sen["Herbert"], "chat", at(k, 1, 15, 30, BERLIN), "up"))
    for k in (1, 2, 3):
        plan.append((amani, grace, "chat", at(k, 3, 15, 30, NAIROBI), "up"))
        plan.append((amani, sen["Mehmet"], "chat", at(k, 3, 16, 30, BERLIN), "up"))
    plan.append((amani, sen["Hans"], "chat", at(5, 6, 11, 0, BERLIN), "up"))

    # recurring weekly pairs; nobody else has history with Grace
    others = [s for s in seniors if s.id != grace.id]
    verified = [v for v in volunteers if v.verified and v.id != amani.id]
    champions = {v.id for v in rng.sample(verified, 10)}  # long-time regulars, several seniors
    pairs = []
    for v in volunteers:
        if v.id == amani.id:
            continue
        champ = v.id in champions
        r = rng.random()
        n = 3 if champ else 0 if r < 0.3 else 2 if r > 0.85 else 1
        cands = [s for s in others if set(s.languages) & set(v.languages)]
        if champ:
            cands.sort(key=lambda s: s.city != v.city)  # local seniors first, for visits
            cands = cands[: max(n, 4)]
        for s in rng.sample(cands, min(n, len(cands))):
            length = rng.choice([8, 9, 10] if champ else [2, 3, 4, 4, 5, 6, 6, 8, 9, 10])
            end = rng.choice([0, 1] if champ else [0, 0, 1, 1, 2, 3])
            start = min(WEEKS - 1, end + length - 1)
            visit = v.verified and v.city == s.city and rng.random() < 0.5
            kind = rng.choices(*zip(*(IN_PERSON_MIX if visit else REMOTE_MIX), strict=True))[0]
            day, hh = rng.randrange(7), rng.choice([10, 11, 14, 15, 16, 17])
            mm = rng.choice([0, 15, 30, 45])
            tz = matching.tz_for(s.country)
            pairs.append((v, s, kind))
            for w in range(start, end - 1, -1):
                if rng.random() < 0.12:
                    continue  # a missed week
                ts = at(w, day, hh, mm, tz)
                if ts < cutoff:
                    plan.append((v, s, kind, ts, "down" if rng.random() < 0.08 else "up"))

    # Christmas event help at German care homes
    events = 0
    care = [s for s in others if s.country == "Germany"]
    for s in rng.sample(care, len(care)):
        helpers = [
            v
            for v in volunteers
            if v.verified and v.city == s.city and set(v.languages) & set(s.languages)
        ]
        ts = at(rng.choice([0, 1, 2]), 5, 14, 0, BERLIN)
        if helpers and ts < cutoff:
            plan.append((rng.choice(helpers), s, rng.choice(["event", "christmas"]), ts, "up"))
            events += 1
        if events >= 10:
            break

    # ended sessions waiting for confirmation: 2 to 3 per coordinator, never Grace or Amani
    by_coord = defaultdict(list)
    for p in pairs:
        by_coord[p[1].coordinator_id].append(p)
    for cid in sorted(by_coord):
        group = by_coord[cid]
        for v, s, kind in rng.sample(
            group, min(len(group), 3 if cid == grace.coordinator_id else 2)
        ):
            plan.append((v, s, kind, now - timedelta(hours=rng.randint(2, 30)), None))

    plan.sort(key=lambda p: p[3])
    return plan


# ---------- tasks ----------


def template_fits(cond: str | None, senior: Senior, org: str) -> bool:
    if cond is None:
        return True
    return {
        "football": any("football" in i for i in senior.interests),
        "migrant": senior.country == "Germany" and senior.languages[0] != "German",
        "wheelchair": "wheelchair" in senior.accessibility_needs,
        "eyesight": "poor_eyesight" in senior.accessibility_needs,
        "carehome": any(w in org for w in ("heim", "Pflege", "Seniorenzentrum")),
    }.get(cond, False)


def task_text(rng, senior: Senior, cat: str, starts_at: datetime, org: str, lang: str):
    region = "de" if senior.country == "Germany" else "ke"
    options = [
        t for t in D.TEMPLATES[cat] if t[0] in ("any", region) and template_fits(t[1], senior, org)
    ]
    if not options:
        return None
    _, _, title, desc = rng.choice(options)
    name = senior.first_name
    if senior.display_name and senior.display_name != name and rng.random() < 0.5:
        name = senior.display_name
    local = starts_at.astimezone(matching.tz_for(senior.country))
    fill = {
        "name": name,
        "lang": lang,
        "interest": rng.choice(senior.interests),
        "day": DAY_NAMES[DAYS[local.weekday()]],
        "org": org,
    }
    return title.format(**fill), desc.format(**fill)


def make_task(rng, senior, cat, starts_at, org, lang, task_id, title=None, desc=None) -> Request:
    if title is None:
        text = task_text(rng, senior, cat, starts_at, org, lang)
        title, desc = text or (f"{CATS[cat]['label']} with {senior.first_name}", "")
    req = Request(
        id=task_id,
        senior_id=senior.id,
        category=cat,
        title=title,
        description=desc or "",
        mode="",
        language=lang,
        starts_at=starts_at,
        duration_minutes=0,
    )
    return tasks.apply_defaults(req, senior)


def pick_start(rng, now: datetime, senior: Senior, cat: str) -> datetime:
    tz = matching.tz_for(senior.country)
    if cat == "evening":
        hour = rng.choice([18, 19])
    elif cat in ("event", "christmas"):
        hour = rng.choice([14, 15, 16])
    else:
        hour = rng.choice([9, 10, 11, 14, 15, 16, 17])
    day = now.astimezone(tz).date() + timedelta(days=rng.randint(0, 13))
    start = datetime.combine(day, time(hour, rng.choice([0, 30])), tz)
    if start < now + timedelta(hours=2):
        start += timedelta(days=1)
    return start.astimezone(UTC)


def open_tasks(rng, now, seniors, org, first_id: int) -> list[Request]:
    """300 to 400 open tasks over the next 14 days."""
    out: list[Request] = []

    def add(s, cat, starts_at, title=None, desc=None, lang=None):
        lang = lang or s.languages[0]
        if lang == s.languages[0] and s.country == "Kenya" and CATS[cat]["mode"] == "remote":
            if "English" in s.languages and rng.random() < 0.3:
                lang = "English"
        req = make_task(rng, s, cat, starts_at, org[s.coordinator_id], lang, first_id + len(out))
        if title:
            req.title, req.description = title, desc
        req.created_at = now - timedelta(hours=rng.randint(1, 72))
        out.append(req)

    keys = list(CATS)
    for s in seniors:
        if s.first_name == "Grace":
            # the demo card: next Thursday 15:30 in Nairobi
            local = now.astimezone(NAIROBI)
            days = (3 - local.weekday()) % 7 or 7
            start = datetime.combine(local.date() + timedelta(days=days), time(15, 30), NAIROBI)
            add(s, "chat", start.astimezone(UTC), *D.GRACE_CHAT, lang="Swahili")
        for cat, title, desc in D.SPECIAL_TASKS.get(s.first_name, []):
            add(s, cat, pick_start(rng, now, s, cat), title, desc)
        if s.first_name == "Jena":
            for _ in range(3):
                start = pick_start(rng, now, s, "evening")
                day = DAY_NAMES[DAYS[start.astimezone(BERLIN).weekday()]]
                title, desc = D.JENA_EVENING
                add(s, "evening", start, title.format(day=day), desc)
        if s.first_name == "Grace":
            continue
        weights = [D.CATEGORY_WEIGHTS[s.country][k] for k in keys]
        # Amani's other regulars only post in-person tasks, so Grace stays her top card
        in_person_only = s.first_name in ("Mehmet", "Hans")
        titles = {r.title for r in out if r.senior_id == s.id}
        want, tries = rng.randint(4, 6), 0
        while sum(r.senior_id == s.id for r in out) < want and tries < 40:
            tries += 1
            cat = rng.choices(keys, weights)[0]
            if in_person_only and CATS[cat]["mode"] == "remote":
                continue
            start = pick_start(rng, now, s, cat)
            text = task_text(rng, s, cat, start, org[s.coordinator_id], s.languages[0])
            if not text or text[0] in titles:
                continue
            titles.add(text[0])
            add(s, cat, start, *text)
    return out


def pending_approvals(rng, tasks_open, seniors, volunteers, first_id, now) -> list[Match]:
    """Verified volunteers waiting for a coordinator's yes on in-person tasks."""
    by_id = {s.id: s for s in seniors}
    lukas = next(v for v in volunteers if v.name == "Lukas")
    out = []
    candidates = [t for t in tasks_open if t.mode == "in_person"]
    herbert = [t for t in candidates if t.title == "Help Herbert hang his Christmas lights"]
    rng.shuffle(candidates)
    per_coord = defaultdict(int)
    for t in herbert + candidates:
        s = by_id[t.senior_id]
        if t.status != "open" or s.first_name == "Grace" or per_coord[s.coordinator_id] >= 3:
            continue
        helpers = [
            v
            for v in volunteers
            if v.verified and v.city == s.city and t.language in v.languages and v.name != "Amani"
        ]
        if not helpers:
            continue
        v = lukas if t in herbert else rng.choice(helpers)
        cand = matching.score_candidate(v, s, t, False, 25, now)
        out.append(
            Match(
                id=first_id + len(out),
                request_id=t.id,
                volunteer_id=v.id,
                score=cand.score,
                reason=cand.reason,
                breakdown=cand.breakdown,
                status="pending_approval",
                created_at=now - timedelta(hours=rng.randint(1, 30)),
            )
        )
        t.status = "claimed"
        per_coord[s.coordinator_id] += 1
    return out


# ---------- seed ----------


def bulk(db: DB, model: type[SQLModel], objs: list[SQLModel]) -> None:
    if objs:
        db.connection().execute(model.__table__.insert(), [o.model_dump() for o in objs])


def seed(db: DB, now: datetime | None = None) -> dict:
    t0 = perf_counter()
    now = now or datetime.now(UTC)
    rng = random.Random(SEED)

    coords = [
        Coordinator(id=i, name=n, organisation=o, country=c, visit_radius_km=r)
        for i, (n, o, c, r, _) in enumerate(D.COORDINATORS, start=1)
    ]
    radius = {c.id: c.visit_radius_km for c in coords}
    org = {c.id: c.organisation for c in coords}
    seniors = build_seniors(rng)
    volunteers = build_volunteers(rng)
    sponsors = [
        Sponsor(id=i, name=n, budget_credits=b, earmark=e)
        for i, (n, b, e) in enumerate(D.SPONSORS, start=1)
    ]
    rewards = [
        Reward(
            id=i, name=n, description=d, icon=ic, credit_price=p, sponsor_id=sp, region=rg, stock=st
        )
        for i, (n, d, ic, p, st, sp, rg) in enumerate(D.REWARDS, start=1)
    ]

    requests, matches, sessions, rows, redemptions = [], [], [], [], []
    earned = defaultdict(int)  # (volunteer, week) -> credits
    issued = defaultdict(int)  # sponsor -> credits
    balance = defaultdict(int)
    last_earn: dict[int, datetime] = {}
    weeks = defaultdict(set)  # pair -> weeks with an "up" session
    bonuses = defaultdict(int)
    met = set()

    def earn(v, s, req, sess, amount, kind, reason, when) -> bool:
        week = ledger.week_bounds(when)[0]
        amount = min(amount, max(0, C["weekly_cap"] - earned[(v.id, week)]))
        if amount <= 0:
            return False
        sp = next(
            (
                x
                for x in ledger.sponsor_order(sponsors, s, req.category)
                if x.budget_credits - issued[x.id] >= amount
            ),
            None,
        )
        if sp is None:
            return False
        rows.append(
            CreditLedger(
                id=len(rows) + 1,
                volunteer_id=v.id,
                session_id=sess.id,
                sponsor_id=sp.id,
                amount=amount,
                kind=kind,
                reason=reason,
                created_at=when,
            )
        )
        earned[(v.id, week)] += amount
        issued[sp.id] += amount
        balance[v.id] += amount
        last_earn[v.id] = when
        return True

    for v, s, cat, ts, rating in plan_history(rng, now, seniors, volunteers):
        n = len(requests) + 1
        lang = next(x for x in s.languages if x in v.languages)
        req = make_task(rng, s, cat, ts, org[s.coordinator_id], lang, n)
        req.status = "done" if rating else "claimed"
        req.created_at = ts - timedelta(days=rng.randint(1, 4))
        cand = matching.score_candidate(
            v, s, req, (v.id, s.id) in met, radius[s.coordinator_id], ts
        )
        m = Match(
            id=n,
            request_id=n,
            volunteer_id=v.id,
            score=cand.score,
            reason=cand.reason,
            breakdown=cand.breakdown,
            status="accepted",
            created_at=req.created_at,
        )
        sess = Session(
            id=n,
            match_id=n,
            request_id=n,
            volunteer_id=v.id,
            senior_id=s.id,
            type=req.type,
            started_at=ts,
            ended_at=ts + timedelta(minutes=rng.randint(25, 45)),
            confirmed_by=s.coordinator_id if rating else None,
            confirmed_at=ts + timedelta(hours=1) if rating else None,
            rating=rating,
            flagged=rating == "down",
        )
        requests.append(req)
        matches.append(m)
        sessions.append(sess)
        if rating != "up":
            continue
        # same rules as ledger.award_session
        when = ts + timedelta(hours=1)
        earn(v, s, req, sess, req.credits, "earn", req.title, when)
        met.add((v.id, s.id))
        weeks[(v.id, s.id)].add(ledger.week_bounds(ts)[0])
        if len(weeks[(v.id, s.id)]) // C["continuity_sessions"] > bonuses[(v.id, s.id)]:
            reason = ledger.bonus_reason(s.first_name)
            if earn(v, s, req, sess, C["continuity_bonus"], "bonus", reason, when):
                bonuses[(v.id, s.id)] += 1

    # past redemptions; Amani keeps her balance for the live demo
    order = [v for v in volunteers if v.name != "Amani"]
    order.sort(key=lambda v: -balance[v.id])  # big savers first, so tablets and laptops appear
    for rank_no, v in enumerate(order):
        for chance in (0.5, 0.35):
            if len(redemptions) >= 90 or (rank_no >= 3 and rng.random() > chance):
                break
            options = [
                (r, w)
                for r, w in zip(rewards, D.REWARD_WEIGHTS, strict=True)
                if r.credit_price <= balance[v.id]
                and r.stock > 0
                and r.region in ("Any", v.country)
            ]
            if not options:
                break
            if rank_no < 3 or rng.random() < 0.5:
                r = max(options, key=lambda o: o[0].credit_price)[0]  # best they can afford
            else:
                r = rng.choices([o[0] for o in options], [o[1] for o in options])[0]
            lo = last_earn[v.id] + timedelta(hours=1)
            hi = now - timedelta(hours=1)
            when = lo + (hi - lo) * rng.random() if lo < hi else hi
            red = Redemption(
                id=len(redemptions) + 1,
                volunteer_id=v.id,
                reward_id=r.id,
                credits_spent=r.credit_price,
                created_at=when,
            )
            redemptions.append(red)
            rows.append(
                CreditLedger(
                    id=len(rows) + 1,
                    volunteer_id=v.id,
                    sponsor_id=r.sponsor_id,
                    redemption_id=red.id,
                    amount=-r.credit_price,
                    kind="redeem",
                    reason=f"redeemed {r.name}",
                    created_at=when,
                )
            )
            balance[v.id] -= r.credit_price
            r.stock -= 1

    board_tasks = open_tasks(rng, now, seniors, org, len(requests) + 1)
    requests += board_tasks
    approvals = pending_approvals(rng, board_tasks, seniors, volunteers, len(matches) + 1, now)
    matches += approvals

    for model, objs in (
        (Coordinator, coords),
        (Senior, seniors),
        (Volunteer, volunteers),
        (Sponsor, sponsors),
        (Reward, rewards),
        (Request, requests),
        (Match, matches),
        (Session, sessions),
        (Redemption, redemptions),
        (CreditLedger, rows),
    ):
        bulk(db, model, objs)
    db.commit()

    # "Picked for you" offers on part of the board, never to Amani so her board stays clean
    amani_id = next(v.id for v in volunteers if v.name == "Amani")
    offers = 0
    open_ids = [t.id for t in board_tasks if t.status == "open" and t.senior_id != 1]
    for tid in rng.sample(open_ids, 45):
        offers += len(matching.create_offers(db, db.get(Request, tid), now, exclude={amani_id}))

    return {
        "coordinators": len(coords),
        "seniors": len(seniors),
        "volunteers": len(volunteers),
        "sponsors": len(sponsors),
        "rewards": len(rewards),
        "sessions": len(sessions),
        "ledger_rows": len(rows),
        "redemptions": len(redemptions),
        "open_tasks": sum(t.status == "open" for t in board_tasks),
        "pending_approvals": len(approvals),
        "open_offers": offers,
        "seconds": round(perf_counter() - t0, 2),
    }


def reset_and_seed() -> dict:
    reset_db()
    with DB(engine) as db:
        return seed(db)


def seed_if_empty() -> None:
    with DB(engine) as db:
        if db.exec(select(Volunteer)).first() is None:
            seed(db)


if __name__ == "__main__":
    counts = reset_and_seed()
    print("Seeded:", ", ".join(f"{v} {k}" for k, v in counts.items()))
