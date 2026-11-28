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
        "call": 10,
        "visit": 30,
        "event": 50,
        "continuity_bonus": 40,
        "continuity_sessions": 4,  # weekly sessions with the same senior per bonus
        "weekly_cap": 100,
    },
    # nominal task length, used for availability fit and "hours of company"
    "duration_minutes": {"call": 30, "visit": 60, "event": 120},
    # task types an unverified volunteer may do
    "unverified_allowed_types": ["call"],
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
