"""All tunable numbers in one place: matching weights, credit values, caps."""

CONFIG: dict = {
    "matching": {
        # continuity > interest > overlap > access, distance is subtracted
        "weights": {
            "continuity": 4.0,
            "interest": 3.0,
            "overlap": 2.0,
            "access": 1.0,
            "distance": 1.0,  # applied to distance_km / radius_km (0..1)
        },
        "offers_per_request": 3,
        "max_open_offers": 3,
        "default_visit_radius_km": 25,
        "max_reason_interests": 2,
    },
    "credits": {
        "continuity_bonus": 40,
        "continuity_sessions": 4,  # weekly sessions with the same senior per bonus
        "weekly_cap": 100,
    },
    # task categories: credits, default mode, minutes; in-person always needs a verified volunteer
    "categories": {
        "chat": {
            "label": "Video or phone chat",
            "credits": 10,
            "mode": "remote",
            "duration_minutes": 30,
            "requires_verified": False,
            "safety_note": "Calls happen in the app. Never share phone numbers or addresses.",
        },
        "reading": {
            "label": "Read aloud or play a game",
            "credits": 15,
            "mode": "remote",
            "duration_minutes": 45,
            "requires_verified": False,
            "safety_note": "Calls happen in the app. Keep it light and fun.",
        },
        "tech": {
            "label": "Tech help",
            "credits": 20,
            "mode": "remote",
            "duration_minutes": 45,
            "requires_verified": False,
            "safety_note": "Never ask for or type in passwords, PINs or bank codes.",
        },
        "letters": {
            "label": "Letters and forms",
            "credits": 20,
            "mode": "remote",
            "duration_minutes": 45,
            "requires_verified": False,
            "safety_note": "Explain and help fill in. No legal or money decisions.",
        },
        "visit": {
            "label": "Visit and company",
            "credits": 30,
            "mode": "in_person",
            "duration_minutes": 60,
            "requires_verified": True,
            "safety_note": "Meet where the coordinator says. No money, gifts or loans.",
        },
        "walk": {
            "label": "Walk or outing",
            "credits": 25,
            "mode": "in_person",
            "duration_minutes": 60,
            "requires_verified": True,
            "safety_note": "Go at their pace. Stay on paths you know.",
        },
        "errands": {
            "label": "Errands",
            "credits": 20,
            "mode": "in_person",
            "duration_minutes": 45,
            "requires_verified": True,
            "safety_note": "The senior pays the shop, never you. Keep the receipt.",
        },
        "household": {
            "label": "Small jobs at home",
            "credits": 25,
            "mode": "in_person",
            "duration_minutes": 60,
            "requires_verified": True,
            "safety_note": "No electrical work, no ladders above 2 steps, no heavy lifting.",
        },
        "appointment": {
            "label": "Company at an appointment",
            "credits": 30,
            "mode": "in_person",
            "duration_minutes": 90,
            "requires_verified": True,
            "safety_note": "You accompany. The senior decides, not you.",
        },
        "christmas": {
            "label": "Christmas help",
            "credits": 40,
            "mode": "in_person",
            "duration_minutes": 120,
            "requires_verified": True,
            "safety_note": "Candles only with the senior present. No ladders above 2 steps.",
        },
        "evening": {
            "label": "Evening company",
            "credits": 40,
            "mode": "in_person",
            "duration_minutes": 180,
            "requires_verified": True,
            "safety_note": "Non-medical: no medication or personal care. Family stays reachable.",
        },
        "event": {
            "label": "Care home event",
            "credits": 50,
            "mode": "in_person",
            "duration_minutes": 120,
            "requires_verified": True,
            "safety_note": "Staff run the event. You help and keep people company.",
        },
    },
    "min_volunteer_age": 18,
    "timezones": {
        "Germany": "Europe/Berlin",
        "Kenya": "Africa/Nairobi",
    },
    "default_timezone": "UTC",
    # senior accessibility need -> volunteer skills that cover it
    "access_skills": {
        "poor_eyesight": ["low_vision_support"],
        "hearing_loss": ["hearing_loss_support", "sign_language"],
        "sign_language": ["sign_language"],
        "dementia": ["dementia_experience"],
        "wheelchair": ["mobility_assistance"],
    },
    # plain words for reason strings
    "need_labels": {
        "poor_eyesight": "poor eyesight",
        "hearing_loss": "hearing loss",
        "sign_language": "sign language",
        "dementia": "dementia",
        "wheelchair": "wheelchair users",
    },
    "jitsi_base_url": "https://meet.jit.si",
}

DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
DAY_NAMES = {
    "mon": "Monday",
    "tue": "Tuesday",
    "wed": "Wednesday",
    "thu": "Thursday",
    "fri": "Friday",
    "sat": "Saturday",
    "sun": "Sunday",
}
