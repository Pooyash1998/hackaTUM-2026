# Task board (spec, decided 2026-11-28)

Replaces the "volunteer receives offers" inbox as the volunteer's home. Matching stays the core: it ranks the board and writes the reason on every card. In the API a task is still a `Request`; the UI says "task".

## Decisions

- Volunteer home = board of open tasks from many seniors, ranked by match score. The volunteer's regular seniors (continuity) first, then "Picked for you" (top matches from `POST /requests`), then the rest.
- Claiming: remote tasks are booked instantly. In-person tasks need coordinator approval of that volunteer.
- No medical or nursing care. Overnight help is "Evening company": non-medical, verified only, family or staff reachable.
- Categories cover everything around older and disabled people (below). Credits, mode and duration per category live in `CONFIG["categories"]`.
- Hard filters stay: shared language (tasks with no shared language are not shown at all), weekly cap 100, in-person = verified only. In-person tasks a volunteer is not verified for ARE shown, locked, with "Verified volunteers only", sorted last.

## Categories (`CONFIG["categories"]`)

| key | label | credits | default mode | minutes | verified | examples / safety note |
| --- | --- | --- | --- | --- | --- | --- |
| chat | Video or phone chat | 10 | remote | 30 | no | weekly chat, chat in her language |
| reading | Read aloud or play a game | 15 | remote | 45 | no | newspaper, football results, cards, quiz |
| tech | Tech help | 20 | remote | 45 | no (in person: yes) | set up a video call with family, phone settings, online banking basics |
| letters | Letters and forms | 20 | remote | 45 | no | understand a letter, fill a form, translate for a migrant senior. No legal or money decisions |
| visit | Visit and company | 30 | in person | 60 | yes | coffee and a chat, look at photo albums |
| walk | Walk or outing | 25 | in person | 60 | yes | park walk, wheelchair outing, walk the dog |
| errands | Errands | 20 | in person | 45 | yes | groceries, pharmacy pickup, post office. Senior pays the shop, never the volunteer |
| household | Small jobs at home | 25 | in person | 60 | yes | light bulbs, curtains, plants, sorting. No electrical, ladders above 2 steps, or heavy lifting |
| appointment | Company at an appointment | 30 | in person | 90 | yes | doctor, town hall, bank. Volunteer accompanies, does not decide |
| christmas | Christmas help | 40 | in person | 120 | yes | decorate, bake biscuits, write cards, go to the Christmas market |
| evening | Evening company | 40 | in person | 180 | yes | keep someone company while family is out. Non-medical: no medication, no personal care |
| event | Care home event | 50 | in person | 120 | yes | Christmas party, music afternoon, bingo |

## Data model changes (`Request` = task)

New fields: `category`, `title`, `description`, `mode` (remote | in_person), `starts_at` (UTC datetime), `duration_minutes`, `credits` (from category), `requires_verified`, `city`, `district`, `lat`, `lon` (default from senior). `time_window` stays, derived from `starts_at` for matching. Status: open | claimed | done | cancelled.

Match status adds `pending_approval` and `rejected` (plus existing offered, accepted, declined, closed).

## API

- `GET /categories` -> `[{key, label, credits, mode, duration_minutes, requires_verified, safety_note}]`
- `GET /volunteers/{id}/board?category=` -> `{categories: [{key, label, count}], tasks: [BoardTask]}`
  - `BoardTask` = task fields + `senior_id, senior_first_name, senior_age, senior_city, senior_languages, senior_interests, senior_accessibility_needs` + `score, reason, distance_km (null if remote), eligible, locked_reason, picked_for_you, regular`
  - Sorted: regular, picked_for_you, eligible by score, then locked
- `POST /requests/{id}/claim` `{volunteer_id}` -> Match (`accepted` for remote, `pending_approval` for in person). 409 if taken, 403 with plain `detail` if not eligible
- `GET /volunteers/{id}/tasks` -> the volunteer's matches with the task embedded (accepted, pending_approval, live, ended awaiting confirm, done, rejected)
- `GET /coordinators/{id}/approvals` -> pending_approval matches with the task and volunteer profile (`name, age, city, verified, languages, skills, sessions_done, thumbs_up_rate`)
- `POST /matches/{id}/approve`, `POST /matches/{id}/reject` (reject reopens the task)
- `POST /requests` also accepts `category, title, description, starts_at, duration_minutes, mode`; still returns `{request, matches}` (top candidates, status offered = "Picked for you" on their board)
- In-person sessions: `POST /sessions` works for in-person tasks too (check-in, no `jitsi_url`), `end` and `confirm` as before. Credits = the task's `credits`

## Seed (demo must look alive)

- About 60 seniors, 150 volunteers, 8 coordinators, Germany + Kenya, plus Herbert (Herr Weber, 84, Munich care home, wheelchair) and Jena (78, Berlin, lives with her daughter who works night shifts).
- 300 to 400 open tasks over the next 14 days across all categories, each with a specific human title and 1 to 2 sentence description, e.g. "Help Herbert hang his Christmas lights", "Keep Jena company on Friday evening while her daughter works a night shift", "Pick up Fatma's prescription at the pharmacy", "Show Wanjiku how to video call her grandson in Canada", "Read the football results to Herr Weber".
- 8 to 10 weeks of history (600 to 900 sessions, redemptions, bonuses) as specified for the dashboard.
- Demo arc: Grace's Swahili chat task (Thursday afternoon) is the top card on Amani's board, `regular: true`, reason "Speaks Swahili, likes football, free Thursdays". Amani has 3 prior weekly calls with Grace so the live 4th confirm gives +10 and +40 bonus and lands on the tablet price.

## UI

- Volunteer tabs: Tasks (board), My tasks, Wallet, Shop.
- Board: category chips (scrollable `GlassGroup` of pills, with counts), task cards on `Surface`: category icon, title, senior name and age, day and time in plain words, duration, "Remote" or place + km, credits badge, reason line, "Your regular" / "Picked for you" / locked badge. Tap -> `GlassSheet` with description, safety note, and one prominent "I'll do it".
- After claiming: remote -> "Booked" + Start call when it's time (demo: always allowed). In person -> "Request sent to <coordinator org>, you'll hear back soon".
- Coordinator Confirm tab gets an Approvals section on top: "Amani wants to help Herbert decorate. Verified, 12 visits, 100% thumbs up." Approve (prominent) / Not this time. Request form gets category, title, date and time.
