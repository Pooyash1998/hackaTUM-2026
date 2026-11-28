# About Mzee

**Gen Z, meet Mzee.** Built at hackaTUM 2026 for the IMC "Tech for Good" challenge.

## Inspiration

It's Christmas Eve. Grace is 79, lives alone near Nairobi and hasn't spoken to anyone in four days. In Munich, Amani, 20, speaks Swahili and would love to help, but she works weekends to pay rent.

The numbers behind that story are hard to ignore: in care homes, 53% of residents show depressive mood, 61% report moderate loneliness and 35% severe loneliness. In one observation study, staff spent 43% of their time with no direct contact with residents at all. Language makes it worse: a senior in rural Kenya, or a migrant senior in a German care home, may only speak Swahili, Kikuyu, Turkish or Arabic.

On the other side, the young people who would make the best companions often can't afford to volunteer for free. And sponsors like IMC fund education but rarely see a countable outcome per euro.

So we asked: what if one euro could do two jobs? A senior gets company, and a young person gets closer to their own laptop. "Mzee" is Swahili for a respected elder. Gen Z, meet Mzee.

## What it does

Mzee is a three-sided marketplace for intergenerational companionship.

- **Care homes and NGO coordinators** register seniors (with consent) and post what they need: a video chat, reading the football results aloud, help with a new phone, a walk, Christmas decorating, or non-medical evening company. Twelve categories in total.
- **Volunteers** browse a task board, TaskRabbit style, ranked for them. Matching applies hard filters first (a shared language, verified volunteers only for in-person tasks, availability across time zones, visit radius), then scores by continuity, shared interests, schedule overlap and accessibility skills. Every match comes with a plain-language reason, like "Speaks Swahili, likes football, free Thursdays".
- **Calls run inside the app** (embedded Jitsi), so no phone numbers or addresses are ever shared, and start and end times are logged.
- **The coordinator confirms with one tap.** Only then do credits land in the volunteer's wallet, from an append-only ledger with a weekly cap of 100 credits. Four weekly sessions with the same senior earn a continuity bonus, because the same friendly voice every week is what actually helps.
- **Credits can only be spent on learning tools:** mobile data, school supplies, online courses, tablets and laptops.
- **Sponsors** fund the credit pool, optionally earmarked by region or campaign (for example, a Christmas campaign), and watch a live impact dashboard: credits funded, hours of company, seniors reached, rewards redeemed, weekly trends and a printable impact report.

The core loop works end to end: request, ranked match, booking, call, confirmation, credits, redemption, and the sponsor dashboard updating live.

## How we built it

- **Backend:** Python, FastAPI and SQLModel on SQLite. The matching weights and credit values live in one config dict. The ledger is append-only, and a balance is always computed as the sum of its rows, never stored. The weekly cap and the "unverified volunteers do calls only" rule are enforced in the backend, not just the UI.
- **Demo data:** a deterministic seed builds a believable world in under half a second: 150 volunteers and about 60 seniors across Germany and Kenya, speaking German, English, Swahili, Kikuyu, Luo, Kamba, Luhya, Somali, Turkish, Arabic, Russian and Polish. It includes ten weeks of history (about 800 sessions), around 300 open tasks and 65 redemptions. The demo story is scripted into the data: Amani has had three Thursday calls with Grace, so confirming the fourth on stage pays 10 credits plus a 40 credit bonus and lands her at exactly the price of a tablet.
- **Tests:** 42 pytest tests cover matching, the ledger, the task board, approvals and the full loop.
- **Frontend:** Next.js 16 (App Router), React, TypeScript and Tailwind v4, with our own design system: violet brand, pill buttons, pastel category tags, illustrated avatars generated locally with DiceBear, and a responsive app shell with a sidebar on desktop and bottom tabs on mobile.
- **Infrastructure:** the backend ships as a Docker image on Render, and the frontend deploys to Vercel. Every push to main deploys both.
- **Pitch video:** recorded with Playwright and ffmpeg, narrated with ElevenLabs.
- **Workflow:** we worked AI-first with coding agents, running several agents in parallel (backend, volunteer board, coordinator, design and auth) against a shared spec and API contract, with conventional commits and formatters (ruff, prettier) at a fixed line width to keep merge conflicts down.

## Challenges we ran into

- **Next.js 16 keeps visited pages mounted.** That's great for state, but it bit us twice. An embedded video call would have kept running after navigating away, so we create and tear down the Jitsi iframe in an effect. And the login page came back still "logging in" after switching accounts, which we found while recording the demo.
- **Time zones.** Matching a Munich student's free Thursday afternoon to a Nairobi senior's preferred slot means converting both sides properly, including daylight saving time.
- **Making the money logic trustworthy.** Weekly caps, continuity bonuses, sponsor earmarks and redemptions all had to stay consistent in an append-only ledger, in both the live API and the seeded history.
- **Parallel development on one repo.** Several agents and humans pushing to main at the same time meant rebase discipline, path-scoped commits and one shared spec as the source of truth.
- **Design.** We went through three visual directions before landing on one that feels like a real product rather than a wireframe.
- **Free-tier hosting.** Render's free tier sleeps after 15 minutes idle, and public Jitsi rooms have limits, so we had to plan around both for a live demo.

## Accomplishments that we're proud of

- The full loop works live, with no faked screens: post a task, get a ranked match with a reason, book, call, confirm, earn, redeem, and watch the sponsor dashboard update.
- Matching explains itself in plain language. Coordinators and volunteers can see why a match was made, and it reflects real constraints: language first, continuity strongest.
- Safety is designed in, not bolted on: senior-side confirmation, in-app calls only, verified-only visits, coordinator approval for in-person tasks, weekly caps, and no medical tasks.
- A sponsor can finally see what one euro did: hours of company and seniors reached on one side, laptops and data bundles on the other.

## What we learned

- Loneliness is not a feature request, it's a logistics problem: language, trust, scheduling and incentives all have to line up at once.
- Continuity matters more than reach. The same voice every Thursday beats a new stranger every week, so we made it the strongest factor in matching and rewarded it with a bonus.
- A small number of hard rules (enforced server-side) plus explainable scoring builds more trust than a clever black box.
- With a clear spec and API contract, AI agents can build in parallel surprisingly well. The hard part is coordination, not code.

## What's next for Mzee

- **Phone-line access (IVR)** for seniors without a smartphone, so they can be reached on any phone through a care home.
- **Real verification:** ID checks and police certificates for in-person volunteers.
- **Real fulfillment:** rewards issued by partner NGOs, and sponsor billing with one credit backed by a fixed euro amount.
- **Better matching:** sentence embeddings for interests, and live translation hints for mixed-language pairs.
- **Care home pilots** in Munich and Nairobi, with multi-organisation accounts and a hosted video provider for longer calls.
- **Christmas campaigns** where companies fund "nobody alone this Christmas" budgets, earmarked by city.
