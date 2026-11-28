# PRD: Mzee

Senior companionship matching platform. hackaTUM 2026, IMC "Tech for Good" challenge.
Tagline: "Gen Z, meet Mzee." (Mzee = Swahili for a respected elder)

Live version (source of truth if this file is out of date): https://claude.ai/artifact/S3FzBJYuzE5dsqcBoEdwgC

## Summary

The platform matches young volunteers with lonely seniors (in care homes, in low-income countries, or living with a disability) for calls and visits in a language they share. Volunteers earn credits for verified sessions and redeem them for learning tools such as tablets, laptops or mobile data. IMC and other sponsors fund the reward pool.

One euro does two jobs: a senior gets company, and a young person in need gets closer to their own learning device. That second part is what ties it to IMC's education focus.

Pitch line: "Every hour of company a young person gives brings them one step closer to their own laptop."

## Problem

Many seniors have plenty of time and nobody to talk to, and Christmas makes it worse. The people who want to help have no easy way in, and the young people who would benefit most can't afford to give their time for free.

Seniors
- In care homes, 53% of residents have depressive mood, 61% report moderate loneliness and 35% severe loneliness (figures from our problem shortlist).
- Staff have no time for conversation. In one observation study, 43% of staff time had no direct contact with residents.
- Language is a barrier. A senior in rural Kenya may only speak Swahili or a local language, and so may a migrant senior in a German care home.
- Many have no smartphone, poor hearing or eyesight, or dementia, so they can't sign up for anything themselves.

Volunteers
- Volunteering is unpaid time. A student working a side job, or a young person in a low-income country, often can't afford it.
- There's no simple, low-commitment entry: most programs want regular in-person shifts.
- Nobody matches them to someone they can actually talk to.

Sponsors
- Donors like IMC fund education but rarely see a direct, countable outcome per euro.

## Users and personas

Seniors never need to use the app themselves: a coordinator speaks for them.

| Role | Example | Needs | Does on the platform |
| --- | --- | --- | --- |
| Senior | Grace, 79, lives alone near Nairobi, speaks Swahili, poor eyesight. Herr Weber, 84, Munich care home, wheelchair. | Someone to talk to regularly, in their language, ideally the same person each time | Nothing directly. Takes calls on the care home tablet or their own phone, gives a thumbs up or down after each session |
| Volunteer | Amani, 20, student in Munich, speaks Swahili, works a side job | Flexible, short tasks; something back for their time | Signs up, sets languages, interests and free times, accepts matches, joins calls or visits, earns and redeems credits |
| Coordinator | Care home staff member or NGO field worker | Low effort, control over who contacts their residents | Registers seniors (with consent), posts requests on their behalf, confirms sessions happened, can block a volunteer |
| Sponsor | IMC, later other companies and foundations | A countable outcome per euro | Funds a credit budget, chooses which rewards or regions to fund, watches an impact dashboard |

## Task board (added 2026-11-28)

Volunteers browse a board of open tasks from many seniors, ranked by matching, and pick one. Twelve categories from chats to Christmas help and evening company, no medical care. Remote tasks book instantly, in-person tasks need coordinator approval. Full spec: [TASK_BOARD.md](TASK_BOARD.md), which wins over this file where they differ.

## Core loop

1. Coordinator posts a request for a senior.
2. Matching ranks volunteers and sends offers.
3. Volunteer accepts.
4. Call (in-app) or visit happens.
5. Senior side confirms (coordinator taps thumbs up or down).
   - yes: credits are added to the volunteer's wallet, backed by a sponsor's credit pool
   - no: no credits, session flagged
6. Volunteer redeems credits for a learning tool.
7. Next week the same pair is preferred (continuity).

## Matching logic

Language is a hard filter, continuity is the strongest preference.

Step 1: hard filters (fail any one, the candidate is dropped)
- Shares at least one language with the senior
- Allowed to do this task type: unverified volunteers get calls only, verified volunteers can also do visits
- Free at the requested time (time zones converted)
- For visits: within the coordinator's set radius

Step 2: score the rest

    score(v, s) = w1 * interest_sim(v, s)
                + w2 * continuity(v, s)
                + w3 * overlap(v, s)
                + w4 * access(v, s)
                - w5 * distance(v, s)

- interest_sim: cosine similarity of text embeddings of both interest profiles
- continuity: 1 if this volunteer met this senior before and the session was rated well, else 0
- overlap: share of the senior's preferred slots the volunteer is free for
- access: volunteer has a skill the senior needs (hearing loss, sign language, dementia experience)
- distance: visits only, in km

Starting weights: w2 highest, then w1, then w3. Keep weights in config.

Step 3: fairness
- Requests from seniors with the fewest sessions this month go first.
- A volunteer gets at most 3 open offers at once.

Every match carries a one-line human reason, e.g. "Speaks Swahili, likes football, free Thursdays".

## Credits and rewards

Credits are earned only for sessions the senior's side confirms, and can only be spent on learning tools.

| Task | Credits | Who can do it |
| --- | --- | --- |
| 30-min phone or video call | 10 | Everyone |
| 1-hour visit | 30 | Verified volunteers |
| Christmas event help at a care home | 50 | Verified volunteers |
| Continuity bonus: 4 weekly sessions with the same senior | 40 | Everyone |

Verification
- Calls run inside the app, start time and duration logged automatically
- The senior or coordinator confirms with one tap
- Visits: the coordinator confirms the volunteer showed up
- Cap: at most 100 credits per volunteer per week

Redeeming
- Reward shop priced in credits: tablet, laptop, mobile data bundle, online course fees, school supplies
- Rewards are shipped or issued as vouchers by the sponsor or a partner NGO (faked in MVP)

Funding
- A sponsor buys a credit budget, 1 credit backed by a fixed euro amount (to be set)
- Budgets can be earmarked: by region, reward type or campaign ("Christmas")
- Every redeemed reward links back to the sessions that earned it

## Safety, trust and privacy

- Volunteers must be 18+ for the MVP
- Unverified volunteers: in-app calls only. Verified (ID check, police certificate where required): visits too
- Coordinators register seniors and can pause or block any volunteer
- No phone numbers, addresses or social handles shared, calls happen in-app
- No money, gifts or loans between volunteer and senior. Report button on every session
- Consent from the senior, or family or legal guardian for dementia, recorded by the coordinator
- Seniors stored with first name, languages, interests, accessibility needs only. No health data, no call recordings
- GDPR: data minimisation, deletion on request, EU hosting
- Anti-gaming: senior-side confirmation plus logged session, weekly caps, flags on repeated short or unconfirmed sessions

## Hackathon MVP scope

Critical feature: one unbroken loop: request, match, call, confirm, credits, redeem.

In
- Volunteer web app, mobile-first: sign up, profile, task board (ranked by matching), my tasks, join call, wallet, reward shop
- Coordinator view: add a senior, post a task, approve in-person volunteers, confirm a session with one tap
- Matching service with filters, score and one-line reason
- In-browser video call (embedded Jitsi), duration logged
- Credit ledger and reward shop with 4 or 5 items
- Sponsor dashboard: credits funded, hours of company, seniors reached, rewards redeemed

Out (named on a slide as next steps)
- Real ID and police-certificate checks
- Real reward shipping, payments, sponsor billing
- Native apps, phone-line (IVR) access
- Multiple organisations with their own admin accounts

Faked for the demo
- Seeded data: about 20 seniors and 40 volunteers across Germany and Kenya, several languages
- Verified status set by hand
- Redemption ends in a confirmation screen

## Tech architecture and data model

- Frontend: Next.js (App Router) + TypeScript + Tailwind, three views (volunteer, coordinator, sponsor) behind a role switch
- Backend: FastAPI (Python), REST
- Database: SQLite via SQLModel for the demo (Postgres later)
- Matching: Python module in the backend; interest embeddings from a small sentence-embedding model, cached per profile
- Calls: embedded Jitsi Meet room per session; backend logs start and end
- LLM (optional): parse a coordinator's free-text request into a structured request
- Hosting: one cloud deployment, never localhost on stage

| Entity | Key fields |
| --- | --- |
| Senior | id, first_name, country, languages[], interests, accessibility_needs[], coordinator_id, consent_recorded |
| Volunteer | id, name, age, country, languages[], interests, availability[], verified, skills[] |
| Coordinator | id, name, organisation, country |
| Request | id, senior_id, type (call, visit, event), language, time_window, note, status |
| Match | id, request_id, volunteer_id, score, reason, status (offered, accepted, declined) |
| Session | id, match_id, started_at, ended_at, confirmed_by, rating |
| CreditLedger | id, volunteer_id, session_id, sponsor_id, amount, reason, created_at |
| Reward | id, name, credit_price, sponsor_id, region, stock |
| Redemption | id, volunteer_id, reward_id, credits_spent, status |
| Sponsor | id, name, budget_credits, earmark |

The ledger is append-only: a balance is always the sum of its rows.

## Demo script

1. Hook: "It's Christmas Eve. Grace, 79, near Nairobi, hasn't spoken to anyone in four days. In Munich, Amani, 20, speaks Swahili and wants to help, but works weekends to pay rent."
2. Coordinator posts Grace's request: "Swahili chat, Thursday afternoon, she loves football."
3. Amani's phone gets the match with the reason. She accepts.
4. A short live call opens on stage (a teammate plays Grace).
5. The coordinator taps confirm. Amani's wallet goes up by 10 credits.
6. Jump ahead: after 4 weekly calls, the continuity bonus lands and Amani redeems a tablet.
7. Sponsor dashboard: hours of company, seniors reached, tablets delivered.
8. Close: "One budget. Two people helped."

## Timeline

Submission closes Sunday 10:00, pitches start 10:15.

| When | Goal |
| --- | --- |
| Sat 10:00 to 12:00 | Ask the IMC booth, freeze the PRD, set up the repo, deploy a hello-world |
| Sat 12:00 to 18:00 | Data model, seed data, matching, volunteer and coordinator screens on mock APIs |
| Sat 18:00 to 24:00 | Wire it end to end: request, match, call, confirm, credits, redeem |
| Sun 00:00 to 04:00 | Sponsor dashboard, UI polish, load test |
| Sun 04:00 to 08:00 | Sleep in shifts, record backup demo video, finish slides |
| Sun 08:00 to 10:00 | Two full rehearsals, then submit |
