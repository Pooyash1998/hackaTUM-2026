# Mzee API

Base URL: `http://localhost:8000` locally, `https://mzee-api-bktc.onrender.com` deployed. Interactive docs at `/docs`. Product spec for the task board: `docs/TASK_BOARD.md`.

Conventions
- JSON in and out. All datetimes are ISO 8601 UTC with a `Z`, e.g. `"2026-12-03T12:30:00Z"`. Render `starts_at` in the viewer's time zone; `time_label` and `time_window` are in the senior's local time.
- Errors: `{"detail": "plain words message"}` with status 400 (bad input or not enough credits), 403 (not allowed, the detail says why), 404 (not found), 409 (wrong state or already taken), 422 (schema validation).
- In the API a task is a `Request`; the UI says "task".
- A time window is `{"day": "thu", "start": "14:00", "end": "17:00"}`. Days are `mon`..`sun`. Volunteer slots are in the volunteer's local time; the backend converts between Germany and Kenya.
- Accessibility needs: `poor_eyesight`, `hearing_loss`, `sign_language`, `dementia`, `wheelchair`. Volunteer skills: `low_vision_support`, `hearing_loss_support`, `sign_language`, `dementia_experience`, `mobility_assistance`.

## Health and admin

`GET /health` -> `{"status": "ok"}`

`POST /admin/reset` (no body) wipes and reseeds the demo data.

```json
{"ok": true, "counts": {"coordinators": 8, "seniors": 65, "volunteers": 150, "sponsors": 4, "rewards": 5, "sessions": 815, "ledger_rows": 937, "redemptions": 60, "open_tasks": 309, "pending_approvals": 9, "open_offers": 48, "seconds": 0.34}}
```

## Categories

`GET /categories` -> `Category[]` in display order: chat, reading, tech, letters, visit, walk, errands, household, appointment, christmas, evening, event.

```json
{"key": "chat", "label": "Video or phone chat", "credits": 10, "mode": "remote", "duration_minutes": 30, "requires_verified": false, "safety_note": "Calls happen in the app. Never share phone numbers or addresses."}
```

| key | credits | mode | minutes |
| --- | --- | --- | --- |
| chat | 10 | remote | 30 |
| reading | 15 | remote | 45 |
| tech | 20 | remote | 45 |
| letters | 20 | remote | 45 |
| visit | 30 | in_person | 60 |
| walk | 25 | in_person | 60 |
| errands | 20 | in_person | 45 |
| household | 25 | in_person | 60 |
| appointment | 30 | in_person | 90 |
| christmas | 40 | in_person | 120 |
| evening | 40 | in_person | 180 |
| event | 50 | in_person | 120 |

In-person tasks always need a verified volunteer.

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
{"id": 1, "name": "IMC", "budget_credits": 60000, "earmark": null}
```

## Seniors

`GET /seniors?coordinator_id=2` (filter optional) -> `Senior[]`, `GET /seniors/{id}`

```json
{
  "id": 2, "first_name": "Herbert", "display_name": "Herr Weber", "age": 84,
  "country": "Germany", "city": "Munich", "district": "Schwabing",
  "languages": ["German"], "interests": ["chess", "history", "football"],
  "accessibility_needs": ["wheelchair"],
  "availability": [{"day": "tue", "start": "15:00", "end": "17:00"}, {"day": "thu", "start": "10:00", "end": "12:00"}],
  "coordinator_id": 2, "consent_recorded": true
}
```

`display_name` is how to address them in the UI ("Herr Weber"); it equals `first_name` for most seniors.

`POST /seniors`: same fields without `id` (`display_name`, `district`, `lat`, `lon` optional). 400 if `consent_recorded` is false or `languages` is empty.

## Tasks (requests)

### Task

```json
{
  "id": 816, "senior_id": 1,
  "senior_first_name": "Grace", "senior_display_name": "Grace", "senior_age": 79,
  "senior_country": "Kenya", "senior_city": "Kiambu",
  "senior_languages": ["Swahili", "Kikuyu"],
  "senior_interests": ["football", "radio dramas", "gardening"],
  "senior_accessibility_needs": ["poor_eyesight"],
  "coordinator_id": 1, "coordinator_organisation": "Nairobi Elder Care Network",
  "category": "chat", "category_label": "Video or phone chat",
  "title": "Weekly Swahili chat with Grace",
  "description": "Grace, 79, lives alone near Nairobi and loves football. Chat in Swahili about her week and the latest matches.",
  "safety_note": "Calls happen in the app. Never share phone numbers or addresses.",
  "mode": "remote", "type": "call", "language": "Swahili",
  "starts_at": "2026-12-03T12:30:00Z", "duration_minutes": 30, "credits": 10,
  "requires_verified": false,
  "city": "Kiambu", "district": "", "lat": -1.1907, "lon": 36.836,
  "time_window": {"day": "thu", "start": "15:30", "end": "16:00"},
  "time_label": "Thursday 3 December, 15:30-16:00",
  "note": "", "status": "open",
  "created_at": "2026-11-26T20:31:06.181514Z"
}
```

- `mode`: `remote` | `in_person`. `type` is the legacy session type: `call` (remote), `visit` (in person), `event` (care home event).
- `status`: `open` (on the board) | `claimed` (booked or waiting for approval) | `done` (confirmed) | `cancelled`.
- `credits`, `duration_minutes`, `requires_verified` come from the category.

`POST /requests` creates a task, puts it on the board and offers it to the top 3 matching volunteers ("Picked for you" on their boards).

```json
{
  "senior_id": 1, "category": "chat",
  "title": "Weekly Swahili chat with Grace",
  "description": "She loves football.",
  "language": "Swahili",
  "starts_at": "2026-12-03T12:30:00Z"
}
```

Optional: `mode` (defaults to the category's), `duration_minutes`, `note`, `radius_km`, `city`, `district`, `lat`, `lon` (default to the senior). Give `starts_at` or a weekly `time_window` (then the next occurrence becomes `starts_at`). `title` defaults to "<category label> with <name>". Legacy `type: "visit"` or `"event"` picks that category. 400 for an unknown category or a language the senior does not speak.

Response: `{"request": Task, "matches": Match[]}`.

`GET /requests?coordinator_id=&senior_id=&status=` -> `Task[]` (newest first).
`GET /requests/{id}` -> `{"request": Task, "matches": Match[]}`.

## Volunteer board

`GET /volunteers/{id}/board?category=reading` (`category` optional)

```json
{
  "categories": [{"key": "chat", "label": "Video or phone chat", "count": 27}, {"key": "reading", "label": "Read aloud or play a game", "count": 28}],
  "tasks": [ BoardTask ]
}
```

`categories` lists all 12 with the count of tasks this volunteer can see (before the category filter).

`BoardTask` = `Task` plus:

```json
{
  "score": 6.866,
  "reason": "Speaks Swahili, likes football, free Thursdays",
  "distance_km": null,
  "eligible": true,
  "locked_reason": null,
  "picked_for_you": false,
  "regular": true,
  "match_id": null
}
```

- Hidden: tasks with no shared language, past tasks, in-person tasks outside the coordinator's radius.
- Shown locked (`eligible: false`): in-person tasks for unverified volunteers (`locked_reason: "Verified volunteers only"`), or everything when this week's 100 credits are reached.
- `regular`: the volunteer has a thumbs-up session with this senior. `picked_for_you`: matching offered it to them (`match_id` is that offer).
- Sorted: eligible first, then regular, then picked for you, then score, then start time. Locked last.

`POST /requests/{id}/claim` `{"volunteer_id": 1}` -> `Match`. Remote: `status: "accepted"` (booked). In person: `status: "pending_approval"`, the coordinator decides. 409 "Someone already took this task" (or the coordinator rejected you for it), 403 with a plain reason ("Only verified volunteers can do in-person tasks", language, weekly cap).

`GET /volunteers/{id}/tasks` -> `Match[]` the volunteer claimed: active ones first (`pending_approval`, `booked`, `live`, `ended`) by start time, then `done`, `flagged`, `rejected`, newest first.

### Match

```json
{
  "id": 873, "request_id": 816, "volunteer_id": 1, "volunteer_name": "Amani",
  "score": 6.866, "reason": "Speaks Swahili, likes football, free Thursdays",
  "status": "accepted", "state": "booked",
  "request_type": "call", "category": "chat", "title": "Weekly Swahili chat with Grace",
  "mode": "remote", "credits": 10,
  "starts_at": "2026-12-03T12:30:00Z", "duration_minutes": 30,
  "language": "Swahili",
  "time_window": {"day": "thu", "start": "15:30", "end": "16:00"},
  "time_label": "Thursday 3 December, 15:30-16:00",
  "note": "",
  "senior_id": 1, "senior_first_name": "Grace", "senior_display_name": "Grace", "senior_age": 79,
  "senior_country": "Kenya", "senior_city": "Kiambu",
  "senior_languages": ["Swahili", "Kikuyu"],
  "senior_interests": ["football", "radio dramas", "gardening"],
  "senior_accessibility_needs": ["poor_eyesight"],
  "session_id": null, "session_status": null, "jitsi_url": null,
  "created_at": "2026-11-28T11:32:35.580255Z",
  "task": { Task }
}
```

- `status`: `offered` | `pending_approval` | `accepted` | `declined` | `rejected` | `closed` (someone else got the task).
- `state` (for display): `pending_approval` | `booked` (accepted, no session yet) | `live` | `ended` (awaiting confirmation) | `done` | `flagged` | `rejected`, or the raw status for offered, declined, closed.
- Once a session exists, `session_id`, `session_status` (`live` | `ended` | `confirmed` | `flagged`) and `jitsi_url` (remote only) are filled.

`GET /volunteers/{id}/matches` -> `Match[]`, the older offers inbox. Default: offered plus accepted ones whose task is not done. `?status=all` returns every match.

`GET /matches/{id}` -> `Match`

`POST /matches/{id}/accept` -> `Match`. Accepting an offer follows the claim rules (in-person goes to `pending_approval`).

`POST /matches/{id}/decline` -> `Match` with `status: "declined"`. The task is offered to the next best volunteer.

## Coordinator approvals

`GET /coordinators/{id}/approvals` -> `Approval[]` for in-person claims on this coordinator's seniors, soonest first. `Approval` = `Match` plus:

```json
{
  "volunteer": {
    "id": 35, "name": "Emre", "age": 24, "city": "Munich", "country": "Germany", "verified": true,
    "languages": ["Turkish", "German", "English"], "skills": ["mobility_assistance"],
    "interests": ["football", "music", "films"],
    "sessions_done": 23, "visits_done": 7, "thumbs_up_rate": 1.0
  }
}
```

`thumbs_up_rate` is 0..1, null if they have no rated sessions yet.

`POST /matches/{id}/approve` -> `Match` (`status: "accepted"`, `state: "booked"`). 409 unless pending.

`POST /matches/{id}/reject` -> `Match` (`status: "rejected"`). The task goes back to `open` on the board.

## Sessions

`POST /sessions` `{"match_id": 873}` -> `Session`. The match must be accepted (409 otherwise). For remote tasks it opens the call; for in-person tasks it is the check-in (no `jitsi_url`). Calling it again while not confirmed returns the same session.

`GET /sessions/{id}` -> `Session`

`POST /sessions/{id}/end` (no body) -> `Session` with `ended_at` set. Idempotent.

### Session

```json
{
  "id": 816, "match_id": 873, "request_id": 816, "type": "call",
  "volunteer_id": 1, "volunteer_name": "Amani",
  "senior_id": 1, "senior_first_name": "Grace", "coordinator_id": 1,
  "jitsi_url": "https://meet.jit.si/mzee-816", "room_name": "mzee-816",
  "status": "live",
  "started_at": "2026-11-28T11:05:04.686670Z", "ended_at": null, "duration_seconds": null,
  "rating": null, "confirmed_by": null, "credits_awarded": 0
}
```

`jitsi_url` is null for in-person tasks. `status`: `live` | `ended` | `confirmed` | `flagged`.

`POST /sessions/{id}/confirm` `{"rating": "up", "coordinator_id": 1}` (`coordinator_id` optional; if sent it must be the senior's coordinator, else 403). Ends the session if still live. "up" writes ledger rows: the task's `credits`, plus a 40 continuity bonus every 4 distinct weeks with the same senior, capped at 100 per volunteer per week. "down" flags the session and writes nothing. 409 if already confirmed.

```json
{
  "session": { Session with "status": "confirmed", "rating": "up", "confirmed_by": 1, "credits_awarded": 50 },
  "credits_awarded": 50,
  "bonus_awarded": true,
  "capped": false,
  "balance": 300,
  "ledger_rows": [
    {"id": 938, "amount": 10, "kind": "earn", "reason": "Weekly Swahili chat with Grace", "session_id": 816, "redemption_id": null, "sponsor_id": 1, "sponsor_name": "IMC", "created_at": "2026-11-28T11:40:00Z"},
    {"id": 939, "amount": 40, "kind": "bonus", "reason": "continuity bonus: 4 weeks with Grace", "session_id": 816, "redemption_id": null, "sponsor_id": 1, "sponsor_name": "IMC", "created_at": "2026-11-28T11:40:00Z"}
  ]
}
```

`GET /coordinators/{id}/sessions` -> `Session[]` for that coordinator's seniors that still need confirming (newest first). `?status=all` for every session.

## Wallet

`GET /volunteers/{id}/wallet`

```json
{
  "volunteer_id": 1, "balance": 250, "earned_this_week": 0, "weekly_cap": 100, "cap_remaining": 100,
  "rows": [
    {"id": 779, "amount": 10, "kind": "earn", "reason": "Weekly chat with Mehmet", "session_id": 723, "redemption_id": null, "sponsor_id": 4, "sponsor_name": "Munich Community Foundation", "created_at": "2026-11-19T16:30:00Z"}
  ]
}
```

Rows newest first. `kind`: `earn` (reason is the task title) | `bonus` | `redeem` (negative amount). Balance is always the sum of rows. Weeks run Monday 00:00 UTC.

## Rewards

`GET /rewards` -> `Reward[]` (cheapest first)

```json
{"id": 4, "name": "Tablet", "description": "A 10-inch tablet for school and video calls", "icon": "tablet", "credit_price": 300, "sponsor_id": 1, "sponsor_name": "IMC", "region": "Any", "stock": 36}
```

Seeded: Mobile data bundle 30 (`data`), School supplies 50 (`supplies`), Online course fees 120 (`course`), Tablet 300 (`tablet`), Laptop 700 (`laptop`).

`POST /redemptions` `{"volunteer_id": 1, "reward_id": 4}`

```json
{"id": 61, "volunteer_id": 1, "reward_id": 4, "reward_name": "Tablet", "credits_spent": 300, "status": "confirmed", "balance_after": 0, "created_at": "2026-11-28T11:45:00Z"}
```

400 `"Not enough credits: you have 250, this costs 300"`, 409 if out of stock.

`GET /volunteers/{id}/redemptions` -> `Redemption[]` (`balance_after` is the current balance).

## Sponsor dashboard

`GET /sponsors/{id}/dashboard`

```json
{
  "sponsor_id": 1, "name": "IMC",
  "budget_credits": 60000, "credits_funded": 11955, "credits_remaining": 48045, "credits_redeemed": 5430,
  "hours_of_company": 353.75, "sessions_confirmed": 566, "seniors_reached": 51, "volunteers_supported": 97,
  "rewards_redeemed": 60,
  "rewards_by_type": [
    {"reward_id": 1, "name": "Mobile data bundle", "icon": "data", "count": 17},
    {"reward_id": 2, "name": "School supplies", "icon": "supplies", "count": 22},
    {"reward_id": 3, "name": "Online course fees", "icon": "course", "count": 16},
    {"reward_id": 4, "name": "Tablet", "icon": "tablet", "count": 4},
    {"reward_id": 5, "name": "Laptop", "icon": "laptop", "count": 1}
  ]
}
```

- `credits_funded`: credits this sponsor's pool has paid out to volunteers. `credits_remaining` = budget minus that.
- `hours_of_company`, `sessions_confirmed`, `seniors_reached`: from sessions backed by this sponsor. Hours use each task's planned `duration_minutes`, so a short live demo call still counts in full.
- `rewards_redeemed`, `credits_redeemed`, `rewards_by_type`: redemptions of this sponsor's rewards.

## Demo data

Deterministic (fixed random seed), dates relative to now, seeds in about 0.4 s:
- 8 coordinators (care homes in Munich, Hamburg, Frankfurt, Cologne; NGOs in Berlin, Nairobi, Mombasa, Kisumu), 65 seniors, 150 volunteers (about 30% verified).
- About 300 open tasks over the next 14 days across all 12 categories, plus 9 in-person claims waiting for approval (including "Help Herbert hang his Christmas lights" by Lukas) and about 50 "Picked for you" offers (never to Amani).
- About 800 past sessions over 10 weeks with ledger rows, continuity bonuses and 60 redemptions across all 5 rewards. 4 ended calls await confirmation (none for Grace's coordinator).
- Grace (senior 1, Kiambu near Nairobi, coordinator 1). Herbert, shown as Herr Weber (senior 2, Munich care home, wheelchair). Jena (78, Berlin, evening company tasks while her daughter works night shifts).
- Amani is volunteer 1, unverified, 250 credits, nothing earned this week. She had 3 weekly calls with Grace on the 3 previous Thursdays. The top card on her board is "Weekly Swahili chat with Grace" (next Thursday 15:30 Nairobi time), `regular: true`, reason "Speaks Swahili, likes football, free Thursdays".
- Claiming it, calling and confirming writes +10 and +40 (continuity bonus), so she lands at exactly 300 = the tablet price.
- Sponsors: IMC (id 1, general pool, funds all rewards), Christmas Together Campaign (id 2, backs christmas and event tasks), Mombasa Coast Education Trust (id 3, Mombasa seniors), Munich Community Foundation (id 4, Munich seniors). Earmarked pools pay first, then IMC. Grace's credits come from IMC.
