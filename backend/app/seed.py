"""Deterministic demo data. Run `uv run python -m app.seed` to reset and seed.

All data is fixed. History dates are relative to now so weekly caps make sense.
"""

from datetime import UTC, datetime, timedelta

from sqlmodel import Session as DB
from sqlmodel import select

from app import ledger
from app.db import engine, reset_db
from app.models import (
    Coordinator,
    Match,
    Request,
    Reward,
    Senior,
    Session,
    Sponsor,
    Volunteer,
)

CITIES = {
    "Munich": (48.137, 11.575),
    "Berlin": (52.520, 13.405),
    "Hamburg": (53.551, 9.993),
    "Cologne": (50.938, 6.960),
    "Frankfurt": (50.110, 8.682),
    "Stuttgart": (48.776, 9.183),
    "Nairobi": (-1.286, 36.817),
    "Kiambu": (-1.171, 36.835),
    "Thika": (-1.033, 37.069),
    "Mombasa": (-4.043, 39.668),
    "Kisumu": (-0.091, 34.768),
    "Nakuru": (-0.303, 36.080),
}

COUNTRY = {
    **dict.fromkeys(
        ["Munich", "Berlin", "Hamburg", "Cologne", "Frankfurt", "Stuttgart"], "Germany"
    ),
    **dict.fromkeys(["Nairobi", "Kiambu", "Thika", "Mombasa", "Kisumu", "Nakuru"], "Kenya"),
}


def slot(day: str, start: str, end: str) -> dict:
    return {"day": day, "start": start, "end": end}


COORDINATORS = [
    ("Wanjiru Kamau", "Nairobi Elder Care Network", "Kenya", 30),
    ("Petra Huber", "Seniorenheim Sonnenhof Muenchen", "Germany", 15),
    ("Jonas Becker", "Nachbarschaftshilfe Berlin", "Germany", 20),
    ("Fatuma Ali", "Mombasa Wazee Support", "Kenya", 25),
]

# first_name, age, city, languages, interests, needs, preferred slots, coordinator index
SENIORS = [
    (
        "Grace",
        79,
        "Kiambu",
        ["Swahili", "Kikuyu"],
        ["football", "radio dramas", "gardening"],
        ["poor_eyesight"],
        [slot("thu", "14:00", "17:00")],
        0,
    ),
    (
        "Herr Weber",
        84,
        "Munich",
        ["German"],
        ["chess", "history", "football"],
        ["wheelchair"],
        [slot("tue", "15:00", "17:00"), slot("thu", "10:00", "12:00")],
        1,
    ),
    (
        "Achieng",
        82,
        "Kisumu",
        ["Luo", "Swahili", "English"],
        ["church music", "fishing", "storytelling"],
        ["hearing_loss"],
        [slot("mon", "10:00", "13:00")],
        0,
    ),
    (
        "Fatma",
        76,
        "Berlin",
        ["Turkish", "German"],
        ["cooking", "family", "gardening"],
        [],
        [slot("mon", "16:00", "19:00")],
        2,
    ),
    (
        "Otieno",
        88,
        "Nairobi",
        ["Swahili", "Luo"],
        ["politics", "news", "draughts"],
        ["hearing_loss"],
        [slot("thu", "16:00", "19:00")],
        0,
    ),
    (
        "Ingrid",
        81,
        "Munich",
        ["German", "English"],
        ["knitting", "classical music", "travel"],
        ["hearing_loss"],
        [slot("wed", "15:00", "18:00")],
        1,
    ),
    (
        "Youssef",
        78,
        "Berlin",
        ["Arabic", "German"],
        ["poetry", "tea", "football"],
        [],
        [slot("tue", "18:00", "21:00")],
        2,
    ),
    (
        "Wanjiku",
        85,
        "Thika",
        ["Kikuyu", "Swahili"],
        ["farming", "church choir", "grandchildren"],
        ["poor_eyesight"],
        [slot("tue", "14:00", "17:00")],
        0,
    ),
    (
        "Helga",
        90,
        "Munich",
        ["German"],
        ["baking", "gardening", "crossword puzzles"],
        ["dementia"],
        [slot("mon", "09:00", "12:00")],
        1,
    ),
    (
        "Baraka",
        77,
        "Mombasa",
        ["Swahili", "English"],
        ["fishing", "football", "music"],
        [],
        [slot("sat", "09:00", "13:00")],
        3,
    ),
    (
        "Olga",
        83,
        "Berlin",
        ["Russian", "German"],
        ["ballet", "chess", "cooking"],
        [],
        [slot("tue", "16:00", "19:00")],
        2,
    ),
    (
        "Mehmet",
        80,
        "Munich",
        ["Turkish", "German"],
        ["football", "backgammon", "music"],
        ["wheelchair"],
        [slot("thu", "13:00", "17:00")],
        1,
    ),
    (
        "Zawadi",
        75,
        "Mombasa",
        ["Swahili"],
        ["cooking", "radio", "church"],
        ["poor_eyesight"],
        [slot("tue", "09:00", "12:00")],
        3,
    ),
    (
        "Gertrud",
        87,
        "Munich",
        ["German"],
        ["opera", "cats", "gardening"],
        ["hearing_loss", "wheelchair"],
        [slot("sat", "10:00", "13:00")],
        1,
    ),
    (
        "Kamau",
        81,
        "Nakuru",
        ["Kikuyu", "Swahili", "English"],
        ["farming", "history", "football"],
        [],
        [slot("wed", "16:00", "19:00")],
        0,
    ),
    (
        "Amina",
        79,
        "Mombasa",
        ["Swahili", "Arabic"],
        ["cooking", "poetry", "sewing"],
        [],
        [slot("mon", "15:00", "18:00")],
        3,
    ),
    (
        "Klaus",
        86,
        "Berlin",
        ["German", "English"],
        ["trains", "history", "jazz"],
        ["dementia"],
        [slot("sat", "10:00", "16:00")],
        2,
    ),
    (
        "Leyla",
        74,
        "Berlin",
        ["Arabic", "German", "English"],
        ["cooking", "films", "family"],
        [],
        [slot("sun", "12:00", "17:00")],
        2,
    ),
    (
        "Njeri",
        80,
        "Nairobi",
        ["Kikuyu", "Swahili", "English"],
        ["knitting", "church choir", "gardening"],
        ["hearing_loss"],
        [slot("wed", "14:00", "17:00")],
        0,
    ),
    (
        "Hans",
        89,
        "Munich",
        ["German"],
        ["football", "card games", "mountains"],
        ["poor_eyesight"],
        [slot("sun", "10:00", "13:00")],
        1,
    ),
]

# name, age, city, languages, interests, free slots (local time), verified, skills
VOLUNTEERS = [
    (
        "Amani",
        20,
        "Munich",
        ["Swahili", "English", "German"],
        ["football", "music", "cooking"],
        [slot("thu", "13:00", "18:00")],
        False,
        [],
    ),
    (
        "Lukas",
        22,
        "Munich",
        ["German", "English"],
        ["chess", "history", "hiking"],
        [slot("tue", "14:00", "18:00"), slot("sat", "10:00", "14:00")],
        True,
        ["mobility_assistance"],
    ),
    (
        "Brian",
        23,
        "Nairobi",
        ["Swahili", "English"],
        ["football", "video games", "music"],
        [slot("sat", "09:00", "13:00"), slot("sun", "14:00", "18:00")],
        True,
        [],
    ),
    (
        "Aylin",
        21,
        "Berlin",
        ["Turkish", "German", "English"],
        ["cooking", "films", "dancing"],
        [slot("mon", "16:00", "20:00"), slot("wed", "16:00", "20:00")],
        True,
        [],
    ),
    (
        "Faith",
        19,
        "Nairobi",
        ["Swahili", "Kikuyu", "English"],
        ["church choir", "fashion", "reading"],
        [slot("thu", "09:00", "12:00"), slot("fri", "14:00", "18:00")],
        False,
        [],
    ),
    (
        "Omar",
        24,
        "Berlin",
        ["Arabic", "German", "English"],
        ["poetry", "football", "coding"],
        [slot("tue", "18:00", "21:00"), slot("thu", "18:00", "21:00")],
        True,
        [],
    ),
    (
        "Sophie",
        20,
        "Munich",
        ["German", "English", "French"],
        ["classical music", "knitting", "travel"],
        [slot("wed", "15:00", "18:00"), slot("sat", "14:00", "17:00")],
        True,
        ["hearing_loss_support"],
    ),
    (
        "Kevin",
        21,
        "Kisumu",
        ["Luo", "Swahili", "English"],
        ["fishing", "music", "storytelling"],
        [slot("mon", "10:00", "13:00"), slot("wed", "10:00", "13:00")],
        False,
        [],
    ),
    (
        "Mercy",
        22,
        "Thika",
        ["Kikuyu", "Swahili", "English"],
        ["farming", "church choir", "cooking"],
        [slot("tue", "14:00", "17:00"), slot("sat", "10:00", "13:00")],
        True,
        ["low_vision_support"],
    ),
    (
        "Jonas",
        25,
        "Munich",
        ["German"],
        ["baking", "gardening", "puzzles"],
        [slot("mon", "09:00", "12:00"), slot("fri", "09:00", "12:00")],
        True,
        ["dementia_experience"],
    ),
    (
        "Hassan",
        20,
        "Mombasa",
        ["Swahili", "Arabic", "English"],
        ["fishing", "football", "poetry"],
        [slot("fri", "15:00", "19:00"), slot("sun", "10:00", "14:00")],
        False,
        [],
    ),
    (
        "Elif",
        23,
        "Munich",
        ["Turkish", "German"],
        ["backgammon", "music", "football"],
        [slot("wed", "17:00", "20:00"), slot("thu", "13:00", "17:00")],
        True,
        ["mobility_assistance"],
    ),
    (
        "Daniel",
        19,
        "Nakuru",
        ["Kikuyu", "Swahili", "English"],
        ["history", "farming", "debate"],
        [slot("thu", "15:00", "18:00")],
        False,
        [],
    ),
    (
        "Anna",
        22,
        "Berlin",
        ["German", "English", "Russian"],
        ["ballet", "chess", "literature"],
        [slot("tue", "16:00", "19:00"), slot("thu", "16:00", "19:00")],
        True,
        [],
    ),
    (
        "Wambui",
        24,
        "Nairobi",
        ["Kikuyu", "Swahili", "English"],
        ["knitting", "gardening", "church choir"],
        [slot("mon", "14:00", "17:00"), slot("wed", "14:00", "17:00")],
        True,
        ["hearing_loss_support"],
    ),
    (
        "Felix",
        21,
        "Hamburg",
        ["German", "English"],
        ["trains", "jazz", "history"],
        [slot("sat", "10:00", "16:00")],
        False,
        [],
    ),
    (
        "Nadia",
        20,
        "Berlin",
        ["Arabic", "German", "English"],
        ["cooking", "films", "fashion"],
        [slot("sun", "12:00", "17:00")],
        True,
        [],
    ),
    (
        "Peter",
        23,
        "Mombasa",
        ["Swahili", "English"],
        ["cooking", "radio", "music"],
        [slot("tue", "09:00", "12:00"), slot("sat", "14:00", "17:00")],
        True,
        ["low_vision_support"],
    ),
    (
        "Mia",
        19,
        "Munich",
        ["German", "English"],
        ["cats", "opera", "gardening"],
        [slot("mon", "15:00", "18:00"), slot("thu", "09:00", "12:00")],
        False,
        [],
    ),
    (
        "Joseph",
        22,
        "Nairobi",
        ["Swahili", "English"],
        ["news", "politics", "draughts"],
        [slot("thu", "16:00", "19:00"), slot("sun", "15:00", "18:00")],
        True,
        ["hearing_loss_support"],
    ),
    (
        "Leon",
        24,
        "Berlin",
        ["German", "English"],
        ["football", "card games", "mountains"],
        [slot("wed", "18:00", "21:00"), slot("sat", "09:00", "12:00")],
        True,
        [],
    ),
    (
        "Halima",
        21,
        "Mombasa",
        ["Swahili", "Arabic"],
        ["sewing", "poetry", "cooking"],
        [slot("mon", "15:00", "18:00"), slot("thu", "10:00", "13:00")],
        False,
        [],
    ),
    (
        "Tim",
        20,
        "Stuttgart",
        ["German", "English"],
        ["coding", "football", "chess"],
        [slot("fri", "17:00", "21:00")],
        False,
        [],
    ),
    (
        "Yusuf",
        22,
        "Cologne",
        ["Turkish", "Arabic", "German"],
        ["football", "backgammon", "cooking"],
        [slot("thu", "18:00", "21:00"), slot("sun", "14:00", "18:00")],
        True,
        [],
    ),
    (
        "Lea",
        21,
        "Munich",
        ["German", "English", "Italian"],
        ["films", "travel", "baking"],
        [slot("tue", "09:00", "13:00"), slot("thu", "14:00", "17:00")],
        True,
        ["dementia_experience"],
    ),
    (
        "Moses",
        25,
        "Kisumu",
        ["Luo", "Swahili", "English"],
        ["church music", "football", "fishing"],
        [slot("sat", "09:00", "12:00"), slot("sun", "14:00", "18:00")],
        True,
        ["hearing_loss_support"],
    ),
    (
        "Sarah",
        19,
        "Frankfurt",
        ["German", "English"],
        ["knitting", "reading", "cats"],
        [slot("mon", "18:00", "21:00"), slot("wed", "18:00", "21:00")],
        False,
        [],
    ),
    (
        "Ali",
        23,
        "Berlin",
        ["Arabic", "Turkish", "German"],
        ["tea", "poetry", "films"],
        [slot("fri", "14:00", "18:00")],
        True,
        [],
    ),
    (
        "Esther",
        20,
        "Nairobi",
        ["Swahili", "Kikuyu", "English"],
        ["music", "dancing", "cooking"],
        [slot("thu", "18:00", "21:00"), slot("sat", "15:00", "18:00")],
        False,
        [],
    ),
    (
        "Max",
        22,
        "Munich",
        ["German", "English"],
        ["history", "mountains", "chess"],
        [slot("thu", "10:00", "13:00"), slot("sun", "10:00", "13:00")],
        True,
        ["mobility_assistance"],
    ),
    (
        "Linda",
        24,
        "Hamburg",
        ["German", "English", "Polish"],
        ["sewing", "gardening", "music"],
        [slot("tue", "15:00", "19:00")],
        True,
        [],
    ),
    (
        "Collins",
        21,
        "Nakuru",
        ["Kikuyu", "Swahili", "English"],
        ["farming", "football", "radio"],
        [slot("wed", "16:00", "19:00"), slot("sat", "10:00", "13:00")],
        False,
        [],
    ),
    (
        "Julia",
        20,
        "Berlin",
        ["German", "English", "Russian"],
        ["ballet", "poetry", "travel"],
        [slot("mon", "10:00", "14:00")],
        False,
        [],
    ),
    (
        "Wafula",
        23,
        "Nairobi",
        ["Swahili", "English"],
        ["coding", "debate", "chess"],
        [slot("tue", "18:00", "21:00"), slot("fri", "18:00", "21:00")],
        True,
        [],
    ),
    (
        "Emre",
        24,
        "Munich",
        ["Turkish", "German", "English"],
        ["football", "music", "films"],
        [slot("mon", "17:00", "20:00"), slot("fri", "15:00", "18:00")],
        True,
        ["mobility_assistance"],
    ),
    (
        "Clara",
        22,
        "Munich",
        ["German", "English"],
        ["opera", "baking", "cats"],
        [slot("wed", "10:00", "13:00"), slot("sat", "10:00", "13:00")],
        True,
        ["hearing_loss_support", "dementia_experience"],
    ),
    (
        "Akinyi",
        20,
        "Kisumu",
        ["Luo", "Swahili", "English"],
        ["storytelling", "music", "church choir"],
        [slot("fri", "10:00", "13:00"), slot("sun", "10:00", "13:00")],
        False,
        [],
    ),
    (
        "Paul",
        25,
        "Cologne",
        ["German", "English"],
        ["jazz", "trains", "photography"],
        [slot("sat", "13:00", "17:00")],
        True,
        [],
    ),
    (
        "Rania",
        21,
        "Frankfurt",
        ["Arabic", "German", "English"],
        ["cooking", "family", "films"],
        [slot("thu", "15:00", "18:00"), slot("sun", "15:00", "18:00")],
        False,
        [],
    ),
    (
        "Noah",
        19,
        "Berlin",
        ["German", "English", "Swahili"],
        ["music", "travel", "basketball"],
        [slot("wed", "14:00", "18:00")],
        False,
        [],
    ),
]

SPONSORS = [
    ("IMC", 20000, None),
    ("Munich Community Foundation", 1500, "Germany"),
]

# name, description, icon, price, stock (all funded by IMC)
REWARDS = [
    ("Tablet", "A 10-inch tablet for school and video calls", "tablet", 200, 20),
    ("Laptop", "A refurbished laptop for studying", "laptop", 600, 5),
    ("Mobile data bundle", "10 GB of mobile data", "data", 30, 200),
    ("Online course fees", "Fees for one online course of your choice", "course", 120, 50),
    ("School supplies", "Books, pens and a backpack", "supplies", 50, 100),
]

# volunteer, senior, type, weeks ago, rating. No history with Grace: her demo match is new.
# Amani ends at 190 credits, so the live demo call makes the 200-credit tablet affordable.
HISTORY = [
    *[("Amani", "Herr Weber", "call", w, "up") for w in range(10, 2, -1)],
    *[("Amani", "Mehmet", "call", w, "up") for w in (3, 2, 1)],
    *[("Sophie", "Ingrid", "call", w, "up") for w in (5, 4, 3, 2)],
    *[("Brian", "Baraka", "call", w, "up") for w in (4, 3, 2, 1)],
    *[("Joseph", "Otieno", "call", w, "up") for w in (3, 2, 1)],
    *[("Mercy", "Wanjiku", "visit", w, "up") for w in (3, 2, 1)],
    ("Jonas", "Helga", "visit", 2, "up"),
    ("Jonas", "Helga", "visit", 1, "up"),
    ("Aylin", "Fatma", "call", 3, "up"),
    ("Aylin", "Fatma", "call", 1, "up"),
    ("Omar", "Youssef", "call", 2, "up"),
    ("Omar", "Youssef", "call", 1, "up"),
    ("Kevin", "Achieng", "call", 2, "down"),
    ("Kevin", "Achieng", "call", 1, "up"),
    ("Elif", "Mehmet", "visit", 1, "up"),
    ("Clara", "Gertrud", "event", 1, "up"),
]

LANGUAGE_FOR = {"Achieng": "Swahili", "Fatma": "Turkish", "Youssef": "Arabic"}

# volunteer, reward, days ago
PAST_REDEMPTIONS = [
    ("Brian", "Mobile data bundle", 3),
    ("Mercy", "School supplies", 2),
    ("Joseph", "Mobile data bundle", 1),
]


def seed(db: DB, now: datetime | None = None) -> dict:
    now = now or datetime.now(UTC)
    coords = []
    for name, org, country, radius in COORDINATORS:
        c = Coordinator(name=name, organisation=org, country=country, visit_radius_km=radius)
        db.add(c)
        coords.append(c)
    db.flush()

    seniors = {}
    for first, age, city, langs, interests, needs, avail, ci in SENIORS:
        lat, lon = CITIES[city]
        s = Senior(
            first_name=first,
            age=age,
            country=COUNTRY[city],
            city=city,
            lat=lat,
            lon=lon,
            languages=langs,
            interests=interests,
            accessibility_needs=needs,
            availability=avail,
            coordinator_id=coords[ci].id,
            consent_recorded=True,
        )
        db.add(s)
        seniors[first] = s

    volunteers = {}
    for name, age, city, langs, interests, avail, verified, skills in VOLUNTEERS:
        lat, lon = CITIES[city]
        v = Volunteer(
            name=name,
            age=age,
            country=COUNTRY[city],
            city=city,
            lat=lat,
            lon=lon,
            languages=langs,
            interests=interests,
            availability=avail,
            verified=verified,
            skills=skills,
        )
        db.add(v)
        volunteers[name] = v

    sponsors = []
    for name, budget, earmark in SPONSORS:
        sp = Sponsor(name=name, budget_credits=budget, earmark=earmark)
        db.add(sp)
        sponsors.append(sp)
    db.flush()

    rewards = {}
    for name, desc, icon, price, stock in REWARDS:
        r = Reward(
            name=name,
            description=desc,
            icon=icon,
            credit_price=price,
            sponsor_id=sponsors[0].id,
            stock=stock,
        )
        db.add(r)
        rewards[name] = r
    db.flush()

    # past sessions, oldest first so bonuses land in order
    for vname, sname, kind, weeks, rating in sorted(HISTORY, key=lambda h: -h[3]):
        v, s = volunteers[vname], seniors[sname]
        when = now - timedelta(weeks=weeks)
        lang = LANGUAGE_FOR.get(sname) or next(x for x in s.languages if x in v.languages)
        req = Request(
            senior_id=s.id,
            type=kind,
            language=lang,
            time_window=s.availability[0],
            status="done",
            created_at=when - timedelta(days=1),
        )
        db.add(req)
        db.flush()
        m = Match(
            request_id=req.id,
            volunteer_id=v.id,
            score=0,
            reason="Earlier match",
            status="accepted",
            created_at=req.created_at,
        )
        db.add(m)
        db.flush()
        sess = Session(
            match_id=m.id,
            request_id=req.id,
            volunteer_id=v.id,
            senior_id=s.id,
            type=kind,
            started_at=when,
            ended_at=when + timedelta(minutes=35),
            confirmed_by=s.coordinator_id,
            confirmed_at=when + timedelta(hours=1),
            rating=rating,
            flagged=rating == "down",
        )
        db.add(sess)
        db.flush()
        if rating == "up":
            ledger.award_session(db, sess, now=when + timedelta(hours=1))

    for vname, rname, days in PAST_REDEMPTIONS:
        ledger.redeem(db, volunteers[vname].id, rewards[rname].id, now=now - timedelta(days=days))

    db.commit()
    return {
        "coordinators": len(coords),
        "seniors": len(seniors),
        "volunteers": len(volunteers),
        "sponsors": len(sponsors),
        "rewards": len(rewards),
        "sessions": len(HISTORY),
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
