# Mzee API

Base URL: `http://localhost:8000` locally, `https://mzee-api-bktc.onrender.com` deployed. Interactive docs at `/docs`.

Conventions
- JSON in and out. All datetimes are ISO 8601 UTC with a `Z`, e.g. `"2026-11-28T11:05:04.686670Z"`.
- Errors: `{"detail": "plain words message"}` with status 400 (bad input or not enough credits), 403 (not allowed), 404 (not found), 409 (wrong state), 422 (schema validation).
- A time window is `{"day": "thu", "start": "14:00", "end": "17:00"}`. Days are `mon`..`sun`. Request windows and senior slots are in the senior's local time, volunteer slots in the volunteer's local time; the backend converts between Germany and Kenya.
- `type` of a request or session: `call` | `visit` | `event`.
- Accessibility needs: `poor_eyesight`, `hearing_loss`, `sign_language`, `dementia`, `wheelchair`. Volunteer skills: `low_vision_support`, `hearing_loss_support`, `sign_language`, `dementia_experience`, `mobility_assistance`.

## Health and admin

`GET /health` -> `{"status": "ok"}`

`POST /admin/reset` (no body) wipes and reseeds the demo data.

```json
{"ok": true, "counts": {"coordinators": 8, "seniors": 64, "volunteers": 150, "sponsors": 4, "rewards": 5, "sessions": 806, "ledger_rows": 923, "redemptions": 60, "open_requests": 14, "open_offers": 26, "seconds": 0.2}}
```

## People (user picker)

`GET /volunteers` -> `Volunteer[]`, `GET /volunteers/{id}` -> `Volunteer`

```json
{
  "id": 1, "name": "Amani", "age": 20, "country": "Germany", "city": "Munich",
  "languages": ["Swahili", "English", "German"],
  "interests": ["football", "music", "cooking"],
  "availability": [{"day": "thu", "start": "13:00", "end": "18:00"}],
  "verified": false, "skills": []
}
```

`POST /volunteers` body: same fields without `id` (`city`, `interests`, `availability`, `skills`, `verified` optional; `lat`, `lon` optional). 400 if `age` < 18.

`GET /coordinators` -> `Coordinator[]`, `GET /coordinators/{id}`

```json
{"id": 1, "name": "Wanjiru Kamau", "organisation": "Nairobi Elder Care Network", "country": "Kenya", "visit_radius_km": 30.0}
```

`GET /sponsors` -> `Sponsor[]`

```json
{"id": 1, "name": "IMC", "budget_credits": 20000, "earmark": null}
```

## Seniors

`GET /seniors?coordinator_id=1` (filter optional) -> `Senior[]`, `GET /seniors/{id}`

```json
{
  "id": 1, "first_name": "Grace", "age": 79, "country": "Kenya", "city": "Kiambu",
  "languages": ["Swahili", "Kikuyu"],
  "interests": ["football", "radio dramas", "gardening"],
  "accessibility_needs": ["poor_eyesight"],
  "availability": [{"day": "thu", "start": "14:00", "end": "17:00"}],
  "coordinator_id": 1, "consent_recorded": true
}
```

`POST /seniors`

```json
{
  "first_name": "Grace", "age": 79, "country": "Kenya", "city": "Kiambu",
  "languages": ["Swahili"], "interests": ["football"], "accessibility_needs": [],
  "availability": [{"day": "thu", "start": "14:00", "end": "17:00"}],
  "coordinator_id": 1, "consent_recorded": true
}
```

400 if `consent_recorded` is false or `languages` is empty. Returns `Senior`.

## Requests and matching

`POST /requests`

```json
{
  "senior_id": 1, "type": "call", "language": "Swahili",
  "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
  "note": "Swahili chat, she loves football"
}
```

`language` defaults to the senior's first language, `type` defaults to `call`, `radius_km` optional (visits; default is the coordinator's radius). Runs matching and returns the request plus the offers it created (up to 3, best first). `request.status` is `open` if offers went out, `unmatched` if nobody fits.

```json
{
  "request": {
    "id": 36, "senior_id": 1, "senior_first_name": "Grace", "type": "call", "language": "Swahili",
    "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
    "time_label": "Thursday 14:00-17:00",
    "note": "Swahili chat, she loves football", "status": "open",
    "created_at": "2026-11-28T11:05:04.665766Z"
  },
  "matches": [ Match, Match, Match ]
}
```

`GET /requests?coordinator_id=&senior_id=&status=` -> `Request[]` (newest first).
`GET /requests/{id}` -> `{"request": Request, "matches": Match[]}` (all statuses).

Request status: `open` -> `matched` (on accept) -> `done` (on confirm). `unmatched` if no volunteer fits.

### Match (one flat row, used for the volunteer inbox and accept/decline responses)

```json
{
  "id": 36, "request_id": 36, "volunteer_id": 1, "volunteer_name": "Amani",
  "score": 6.866,
  "reason": "Met Grace before, speaks Swahili, likes football, free Thursdays",
  "status": "offered",
  "request_type": "call", "language": "Swahili",
  "time_window": {"day": "thu", "start": "14:00", "end": "17:00"},
  "time_label": "Thursday 14:00-17:00",
  "note": "Swahili chat, she loves football",
  "senior_id": 1, "senior_first_name": "Grace", "senior_age": 79,
  "senior_country": "Kenya", "senior_city": "Kiambu",
  "senior_languages": ["Swahili", "Kikuyu"],
  "senior_interests": ["football", "radio dramas", "gardening"],
  "senior_accessibility_needs": ["poor_eyesight"],
  "session_id": null, "session_status": null, "jitsi_url": null,
  "created_at": "2026-11-28T11:05:04.671371Z"
}
```

Match status: `offered` | `accepted` | `declined` | `closed` (another volunteer accepted first). Once a session exists, `session_id`, `session_status` (`live` | `ended` | `confirmed` | `flagged`) and `jitsi_url` are filled.

`GET /volunteers/{id}/matches` -> `Match[]`. Default shows active rows only: offered, plus accepted ones whose request is not done yet. Accepted first, then offers for seniors with the fewest sessions this month, then by score. `?status=all` returns every match.

`GET /matches/{id}` -> `Match`

`POST /matches/{id}/accept` -> `Match` with `status: "accepted"`. Closes the other offers for that request. 409 if the offer is no longer open, 403 if an unverified volunteer tries a visit or event. Accepting twice is a no-op.

`POST /matches/{id}/decline` -> `Match` with `status: "declined"`. The request is offered to the next best volunteer.

## Sessions

`POST /sessions` `{"match_id": 36}` -> `Session`. The match must be accepted (409 otherwise). Calling it again while the session is not confirmed returns the same session.

`GET /sessions/{id}` -> `Session`

`POST /sessions/{id}/end` (no body) -> `Session` with `ended_at` set. Idempotent.

### Session

```json
{
  "id": 36, "match_id": 36, "request_id": 36, "type": "call",
  "volunteer_id": 1, "volunteer_name": "Amani",
  "senior_id": 1, "senior_first_name": "Grace", "coordinator_id": 1,
  "jitsi_url": "https://meet.jit.si/mzee-36", "room_name": "mzee-36",
  "status": "live",
  "started_at": "2026-11-28T11:05:04.686670Z", "ended_at": null, "duration_seconds": null,
  "rating": null, "confirmed_by": null, "credits_awarded": 0
}
```

`jitsi_url` is null for visits and events. `status`: `live` | `ended` | `confirmed` | `flagged`.

`POST /sessions/{id}/confirm` `{"rating": "up", "coordinator_id": 1}` (`coordinator_id` optional; if sent it must be the senior's coordinator, else 403). Ends the session if still live. "up" writes ledger rows (call 10, visit 30, event 50, plus a 40 continuity bonus every 4 distinct weeks with the same senior, capped at 100 per volunteer per week). "down" flags the session and writes nothing. 409 if already confirmed.

```json
{
  "session": { Session with "status": "confirmed", "rating": "up", "confirmed_by": 1, "credits_awarded": 50 },
  "credits_awarded": 50,
  "bonus_awarded": true,
  "capped": false,
  "balance": 300,
  "ledger_rows": [
    {
      "id": 924, "amount": 10, "kind": "earn", "reason": "call with Grace",
      "session_id": 807, "redemption_id": null, "sponsor_id": 1, "sponsor_name": "IMC",
      "created_at": "2026-11-28T11:05:04.695993Z"
    },
    {
      "id": 925, "amount": 40, "kind": "bonus", "reason": "continuity bonus: 4 weeks with Grace",
      "session_id": 807, "redemption_id": null, "sponsor_id": 1, "sponsor_name": "IMC",
      "created_at": "2026-11-28T11:05:04.695993Z"
    }
  ]
}
```

`GET /coordinators/{id}/sessions` -> `Session[]` for that coordinator's seniors that still need confirming (newest first). `?status=all` for every session.

## Wallet

`GET /volunteers/{id}/wallet`

```json
{
  "volunteer_id": 1, "balance": 300, "earned_this_week": 50, "weekly_cap": 100, "cap_remaining": 50,
  "rows": [
    {
      "id": 42, "amount": 10, "kind": "earn", "reason": "call with Grace",
      "session_id": 36, "redemption_id": null, "sponsor_id": 1, "sponsor_name": "IMC",
      "created_at": "2026-11-28T11:05:04.695993Z"
    }
  ]
}
```

Rows newest first. `kind`: `earn` | `bonus` | `redeem` (negative amount). Balance is always the sum of rows. Weeks run Monday 00:00 UTC.

## Rewards

`GET /rewards` -> `Reward[]` (cheapest first)

```json
{
  "id": 4, "name": "Tablet", "description": "A 10-inch tablet for school and video calls",
  "icon": "tablet", "credit_price": 300, "sponsor_id": 1, "sponsor_name": "IMC",
  "region": "Any", "stock": 36
}
```

Seeded: Mobile data bundle 30 (`data`), School supplies 50 (`supplies`), Online course fees 120 (`course`), Tablet 300 (`tablet`), Laptop 800 (`laptop`).

`POST /redemptions` `{"volunteer_id": 1, "reward_id": 4}`

```json
{
  "id": 61, "volunteer_id": 1, "reward_id": 4, "reward_name": "Tablet",
  "credits_spent": 300, "status": "confirmed", "balance_after": 0,
  "created_at": "2026-11-28T11:05:04.707608Z"
}
```

400 `"Not enough credits: you have 250, this costs 300"`, 409 if out of stock.

`GET /volunteers/{id}/redemptions` -> `Redemption[]` (`balance_after` is the current balance).

## Sponsor dashboard

`GET /sponsors/{id}/dashboard`

```json
{
  "sponsor_id": 1, "name": "IMC",
  "budget_credits": 60000,
  "credits_funded": 10050,
  "credits_remaining": 49950,
  "credits_redeemed": 5070,
  "hours_of_company": 294.0,
  "sessions_confirmed": 502,
  "seniors_reached": 47,
  "volunteers_supported": 88,
  "rewards_redeemed": 60,
  "rewards_by_type": [
    {"reward_id": 1, "name": "Mobile data bundle", "icon": "data", "count": 19},
    {"reward_id": 2, "name": "School supplies", "icon": "supplies", "count": 26},
    {"reward_id": 3, "name": "Online course fees", "icon": "course", "count": 10},
    {"reward_id": 4, "name": "Tablet", "icon": "tablet", "count": 4},
    {"reward_id": 5, "name": "Laptop", "icon": "laptop", "count": 1}
  ]
}
```

- `credits_funded`: credits this sponsor's pool has paid out to volunteers. `credits_remaining` = budget minus that.
- `hours_of_company`, `sessions_confirmed`, `seniors_reached`: from sessions backed by this sponsor. Hours use the nominal task length (call 30 min, visit 60, event 120).
- `rewards_redeemed`, `credits_redeemed`, `rewards_by_type`: redemptions of this sponsor's rewards.

## Demo data

Deterministic (fixed random seed), dates relative to now: 8 coordinators, 64 seniors, 150 volunteers across Germany and Kenya, about 800 sessions over the last 10 weeks (mostly calls, some visits, a few Christmas events, about 7% thumbs down), matching ledger rows with continuity bonuses, 60 past redemptions across all 5 rewards, 14 open requests with offers waiting, and 4 ended calls awaiting confirmation (none for Grace's coordinator).

- Grace (senior 1, Kiambu near Nairobi, coordinator 1 Wanjiru Kamau). Herr Weber (senior 2, Munich care home, coordinator 2).
- Amani is volunteer 1, unverified, 250 credits. She has 3 earlier weekly calls with Grace on the 3 previous Thursdays and nothing earned this week.
- The demo request "Grace, Swahili, call, Thursday 14:00-17:00" ranks Amani first with reason "Met Grace before, speaks Swahili, likes football, free Thursdays". Seeded open offers never go to Amani, so her inbox shows only Grace's.
- Confirming that live call writes +10 (call) and +40 (continuity bonus, 4 weeks with Grace), so she lands at exactly 300 = the tablet price.
- Sponsors: IMC (id 1, general pool, funds all rewards), Christmas Together Campaign (id 2, backs Christmas events), Mombasa Coast Education Trust (id 3, Mombasa seniors), Munich Community Foundation (id 4, Munich seniors). Earmarked pools pay first, then IMC. Grace's credits come from IMC.
