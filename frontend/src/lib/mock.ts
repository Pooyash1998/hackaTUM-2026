// Dev-only stand-in for the backend. Shapes mirror lib/api.ts.

import { ApiError } from "./api";

const state = {
  matchStatus: "offered" as string,
  sessionId: null as number | null,
  ended: false,
  rows: [
    {
      id: 1,
      amount: 10,
      kind: "earn",
      reason: "30-min call with Grace",
      created_at: "2026-11-26T15:00:00Z",
    },
  ] as { id: number; amount: number; kind: string; reason: string; created_at: string }[],
};

const volunteers = [
  {
    id: 1,
    name: "Amani",
    age: 20,
    country: "Germany",
    city: "Munich",
    languages: ["Swahili", "English", "German"],
    interests: ["football", "music"],
    verified: false,
  },
  {
    id: 2,
    name: "Lena",
    age: 22,
    country: "Germany",
    city: "Berlin",
    languages: ["German", "English"],
    interests: ["cooking"],
    verified: true,
  },
];

const rewards = [
  {
    id: 1,
    name: "Tablet",
    description: "10-inch tablet for school",
    icon: "tablet",
    credit_price: 300,
    region: "Any",
    stock: 12,
  },
  {
    id: 2,
    name: "Laptop",
    description: "Refurbished laptop",
    icon: "laptop",
    credit_price: 800,
    region: "Any",
    stock: 5,
  },
  {
    id: 3,
    name: "Mobile data",
    description: "10 GB data bundle",
    icon: "data",
    credit_price: 40,
    region: "Kenya",
    stock: 100,
  },
  {
    id: 4,
    name: "Online course",
    description: "One course of your choice",
    icon: "course",
    credit_price: 150,
    region: "Any",
    stock: 50,
  },
  {
    id: 5,
    name: "School supplies",
    description: "Books, pens, backpack",
    icon: "supplies",
    credit_price: 60,
    region: "Any",
    stock: 40,
  },
];

const match = () => ({
  id: 1,
  request_id: 1,
  volunteer_id: 1,
  score: 0.92,
  reason: "Speaks Swahili, likes football, free Thursdays",
  status: state.matchStatus,
  request_type: "call",
  time_window: { day: "thu", start: "14:00", end: "17:00" },
  note: "She loves football.",
  senior_first_name: "Grace",
  senior_age: 79,
  senior_country: "Kenya",
  senior_city: "Nairobi",
  senior_languages: ["Swahili"],
  senior_interests: ["football", "radio"],
  session_id: state.sessionId,
});

const session = () => ({
  id: state.sessionId ?? 1,
  match_id: 1,
  jitsi_url: `https://meet.jit.si/mzee-${state.sessionId ?? 1}`,
  senior_first_name: "Grace",
  started_at: new Date().toISOString(),
  ended_at: state.ended ? new Date().toISOString() : null,
  rating: null,
});

const coordState = {
  confirmed: false,
  redeemed: 0,
  seniors: [
    {
      id: 1,
      first_name: "Grace",
      age: 79,
      country: "Kenya",
      city: "Kiambu",
      languages: ["Swahili", "Kikuyu"],
      interests: ["football", "radio dramas", "gardening"],
      accessibility_needs: ["poor_eyesight"],
      availability: [{ day: "thu", start: "14:00", end: "17:00" }],
      coordinator_id: 1,
      consent_recorded: true,
    },
    {
      id: 3,
      first_name: "Achieng",
      age: 82,
      country: "Kenya",
      city: "Kisumu",
      languages: ["Luo", "Swahili", "English"],
      interests: ["church music", "fishing"],
      accessibility_needs: ["hearing_loss"],
      availability: [{ day: "mon", start: "10:00", end: "13:00" }],
      coordinator_id: 1,
      consent_recorded: true,
    },
  ] as Record<string, unknown>[],
};

const pendingSession = () => ({
  id: state.sessionId ?? 1,
  match_id: 1,
  request_id: 1,
  type: "call",
  volunteer_id: 1,
  volunteer_name: "Amani",
  senior_id: 1,
  senior_first_name: "Grace",
  coordinator_id: 1,
  jitsi_url: "https://meet.jit.si/mzee-1",
  status: state.ended ? "ended" : "live",
  started_at: new Date(Date.now() - 12 * 60000).toISOString(),
  ended_at: state.ended ? new Date().toISOString() : null,
  duration_seconds: 720,
  rating: null,
  credits_awarded: 0,
});

const dashboard = () => ({
  sponsor_id: 1,
  name: "IMC",
  budget_credits: 20000,
  credits_funded: 210 + (coordState.confirmed ? 10 : 0),
  credits_remaining: 19790 - (coordState.confirmed ? 10 : 0),
  credits_redeemed: 110 + coordState.redeemed,
  hours_of_company: 7 + (coordState.confirmed ? 0.5 : 0),
  sessions_confirmed: 11 + (coordState.confirmed ? 1 : 0),
  seniors_reached: 4,
  volunteers_supported: 4,
  rewards_redeemed: 3 + (coordState.redeemed ? 1 : 0),
  rewards_by_type: rewards.map((r) => ({
    reward_id: r.id,
    name: r.name,
    icon: r.icon,
    count: r.id === 3 ? 2 : r.id === 5 ? 1 : 0,
  })),
});

const balance = () => state.rows.reduce((s, r) => s + r.amount, 0);

// ---- Coordinator task board mocks: categories, approvals, post a task ----

const coordCat = (
  key: string,
  label: string,
  credits: number,
  mode: "remote" | "in_person",
  duration_minutes: number,
  safety_note: string,
) => ({
  key,
  label,
  credits,
  mode,
  duration_minutes,
  requires_verified: mode === "in_person",
  safety_note,
});

const coordCategories = [
  coordCat("chat", "Video or phone chat", 10, "remote", 30, "Calls happen in the app."),
  coordCat("reading", "Read aloud or play a game", 15, "remote", 45, "Keep it light and fun."),
  coordCat("tech", "Tech help", 20, "remote", 45, "Never ask for passwords, PINs or bank codes."),
  coordCat("letters", "Letters and forms", 20, "remote", 45, "No legal or money decisions."),
  coordCat("visit", "Visit and company", 30, "in_person", 60, "No money, gifts or loans."),
  coordCat("walk", "Walk or outing", 25, "in_person", 60, "Go at their pace."),
  coordCat("errands", "Errands", 20, "in_person", 45, "The senior pays the shop, never you."),
  coordCat("household", "Small jobs at home", 25, "in_person", 60, "No ladders above 2 steps."),
  coordCat("appointment", "Company at an appointment", 30, "in_person", 90, "The senior decides."),
  coordCat("christmas", "Christmas help", 40, "in_person", 120, "No ladders above 2 steps."),
  coordCat("evening", "Evening company", 40, "in_person", 180, "Non-medical: no medication."),
  coordCat("event", "Care home event", 50, "in_person", 120, "Staff run the event."),
];

const coordInDays = (days: number, hourUtc: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hourUtc, 0, 0, 0);
  return d.toISOString();
};

const approvalState = {
  decided: new Set<number>(),
  rows: [
    {
      id: 501,
      request_id: 401,
      volunteer_id: 3,
      status: "pending_approval",
      reason: "Verified, lives 2 km away, helped Herbert before",
      task: {
        id: 401,
        senior_id: 2,
        senior_first_name: "Herbert",
        senior_country: "Germany",
        category: "christmas",
        title: "Help Herbert hang his Christmas lights",
        description: "Herbert wants his window to sparkle for his grandchildren.",
        mode: "in_person",
        starts_at: coordInDays(2, 14),
        duration_minutes: 120,
        credits: 40,
        requires_verified: true,
        city: "Munich",
        district: "Schwabing",
        status: "claimed",
      },
      volunteer: {
        id: 3,
        name: "Amani",
        age: 20,
        city: "Munich",
        verified: true,
        languages: ["Swahili", "English", "German"],
        skills: [],
        sessions_done: 12,
        thumbs_up_rate: 1,
      },
    },
    {
      id: 502,
      request_id: 402,
      volunteer_id: 2,
      status: "pending_approval",
      reason: "Verified, speaks German, free Friday evenings",
      task: {
        id: 402,
        senior_id: 5,
        senior_first_name: "Jena",
        senior_country: "Germany",
        category: "evening",
        title: "Keep Jena company on Friday evening while her daughter works a night shift",
        description: "Jena likes quiz shows and a cup of tea.",
        mode: "in_person",
        starts_at: coordInDays(6, 18),
        duration_minutes: 180,
        credits: 40,
        requires_verified: true,
        city: "Berlin",
        district: "Pankow",
        status: "claimed",
      },
      volunteer: {
        id: 2,
        name: "Lena",
        age: 22,
        city: "Berlin",
        verified: true,
        languages: ["German", "English"],
        skills: ["dementia_experience"],
        sessions_done: 7,
        thumbs_up_rate: 0.86,
      },
    },
  ],
};

const coordPicked = [
  {
    id: 1,
    volunteer_id: 1,
    volunteer_name: "Amani",
    score: 6.9,
    reason: "Met Grace before, speaks Swahili, likes football, free Thursdays",
  },
  {
    id: 2,
    volunteer_id: 4,
    volunteer_name: "Daniel",
    score: 4.2,
    reason: "Speaks Swahili, likes football",
  },
  {
    id: 3,
    volunteer_id: 5,
    volunteer_name: "Joseph",
    score: 3.1,
    reason: "Speaks Swahili, free Thursdays",
  },
];

function coordinatorTaskMock(path: string, method: string, body: Record<string, unknown>) {
  if (path === "/categories") return coordCategories;
  if (/^\/coordinators\/\d+\/approvals$/.test(path))
    return approvalState.rows.filter((r) => !approvalState.decided.has(r.id));
  const decide = path.match(/^\/matches\/(\d+)\/(approve|reject)$/);
  if (decide && method === "POST") {
    const row = approvalState.rows.find((r) => r.id === Number(decide[1]));
    if (!row) throw new Error("mock: no such approval");
    approvalState.decided.add(row.id);
    return { ...row, status: decide[2] === "approve" ? "accepted" : "rejected" };
  }
  if (path === "/requests" && method === "POST" && body.category) {
    state.matchStatus = "offered";
    const c = coordCategories.find((x) => x.key === body.category) ?? coordCategories[0];
    const senior = coordState.seniors.find((s) => s.id === body.senior_id);
    return {
      request: {
        id: 900,
        senior_id: body.senior_id,
        senior_first_name: (senior?.first_name as string) ?? "Grace",
        status: "open",
        time_label: "",
        category: c.key,
        title: body.title,
        description: body.description,
        mode: body.mode,
        starts_at: body.starts_at,
        duration_minutes: body.duration_minutes,
        credits: c.credits,
        requires_verified: c.requires_verified,
      },
      matches: coordPicked.map((p) => ({ ...match(), ...p, request_id: 900, status: "offered" })),
    };
  }
  return undefined;
}

// ---- end coordinator task board mocks ----

export async function mock(path: string, init?: RequestInit): Promise<unknown> {
  const method = init?.method ?? "GET";
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  await new Promise((r) => setTimeout(r, 150));

  const task = taskMock(path, method, body);
  if (task !== undefined) return task;
  const taskBoard = coordinatorTaskMock(path, method, body);
  if (taskBoard !== undefined) return taskBoard;

  if (path === "/volunteers") return volunteers;
  if (path === "/coordinators")
    return [{ id: 1, name: "Wanjiru", organisation: "Nairobi Elder Care", country: "Kenya" }];
  if (path === "/sponsors") return [{ id: 1, name: "IMC", country: "Germany" }];
  if (/^\/volunteers\/\d+$/.test(path)) return volunteers[0];
  if (/\/volunteers\/\d+\/matches$/.test(path))
    return state.matchStatus === "declined" ? [] : [match()];
  if (path.endsWith("/accept")) return ((state.matchStatus = "accepted"), match());
  if (path.endsWith("/decline")) return ((state.matchStatus = "declined"), match());
  if (path === "/sessions" && method === "POST") {
    state.sessionId = 1;
    state.ended = false;
    return session();
  }
  if (/^\/sessions\/\d+\/end$/.test(path)) return ((state.ended = true), session());
  if (/^\/sessions\/\d+$/.test(path)) return session();
  if (/\/wallet$/.test(path))
    return {
      volunteer_id: 1,
      balance: balance(),
      earned_this_week: 10,
      weekly_cap: 100,
      rows: [...state.rows].reverse(),
    };
  if (path === "/rewards") return rewards;
  if (path === "/redemptions") {
    const reward = rewards.find((r) => r.id === body.reward_id)!;
    if (balance() < reward.credit_price) throw new Error("Not enough credits");
    state.rows.push({
      id: state.rows.length + 1,
      amount: -reward.credit_price,
      kind: "redeem",
      reason: `Redeemed ${reward.name}`,
      created_at: new Date().toISOString(),
    });
    coordState.redeemed += reward.credit_price;
    return { id: 1, reward_id: reward.id, credits_spent: reward.credit_price, status: "confirmed" };
  }
  if (/^\/coordinators\/\d+$/.test(path))
    return {
      id: 1,
      name: "Wanjiru",
      organisation: "Nairobi Elder Care",
      country: "Kenya",
      visit_radius_km: 30,
    };
  if (/^\/coordinators\/\d+\/sessions$/.test(path))
    return state.sessionId && !coordState.confirmed ? [pendingSession()] : [];
  if (/^\/sessions\/\d+\/confirm$/.test(path)) {
    const up = body.rating === "up";
    coordState.confirmed = true;
    if (up)
      state.rows.push({
        id: state.rows.length + 1,
        amount: 10,
        kind: "earn",
        reason: "call with Grace",
        created_at: new Date().toISOString(),
      });
    return {
      session: { ...pendingSession(), status: up ? "confirmed" : "flagged", rating: body.rating },
      credits_awarded: up ? 10 : 0,
      bonus_awarded: false,
      capped: false,
      balance: balance(),
    };
  }
  if (path.startsWith("/seniors") && method === "POST") {
    const senior = { ...body, id: 100 + coordState.seniors.length };
    coordState.seniors.push(senior);
    return senior;
  }
  if (path.startsWith("/seniors")) return coordState.seniors;
  if (path === "/requests" && method === "POST") {
    state.matchStatus = "offered";
    return {
      request: {
        id: 1,
        senior_id: body.senior_id,
        senior_first_name: "Grace",
        status: "open",
        time_label: "Thursday 14:00-17:00",
      },
      matches: [
        { ...match(), volunteer_name: "Amani", score: 2.87 },
        {
          ...match(),
          id: 2,
          volunteer_id: 2,
          volunteer_name: "Baraka",
          score: 1.9,
          reason: "Speaks Swahili, free Thursdays",
        },
      ],
    };
  }
  if (/^\/sponsors\/\d+\/dashboard$/.test(path)) return dashboard();
  throw new Error(`mock: no handler for ${method} ${path}`);
}

// ---- Task board mock: categories, board, claim, my tasks (volunteer side) ----

const CATEGORIES = [
  ["chat", "Video or phone chat", 10, "remote", 30, false, null],
  ["reading", "Read aloud or play a game", 15, "remote", 45, false, null],
  ["tech", "Tech help", 20, "remote", 45, false, null],
  [
    "letters",
    "Letters and forms",
    20,
    "remote",
    45,
    false,
    "Help them understand. No legal or money decisions.",
  ],
  ["visit", "Visit and company", 30, "in_person", 60, true, null],
  [
    "walk",
    "Walk or outing",
    25,
    "in_person",
    60,
    true,
    "Stay on paths you know. Call the coordinator if anyone feels unwell.",
  ],
  ["errands", "Errands", 20, "in_person", 45, true, "The senior pays the shop, never you."],
  [
    "household",
    "Small jobs at home",
    25,
    "in_person",
    60,
    true,
    "No electrical work, no ladders above 2 steps, no heavy lifting.",
  ],
  [
    "appointment",
    "Company at an appointment",
    30,
    "in_person",
    90,
    true,
    "You keep them company. You don't make decisions for them.",
  ],
  [
    "christmas",
    "Christmas help",
    40,
    "in_person",
    120,
    true,
    "No ladders above 2 steps. Use only lights with a safety mark.",
  ],
  [
    "evening",
    "Evening company",
    40,
    "in_person",
    180,
    true,
    "Non-medical: no medication, no personal care. Family or staff stay reachable.",
  ],
  [
    "event",
    "Care home event",
    50,
    "in_person",
    120,
    true,
    "Care home staff lead the event. You help and keep people company.",
  ],
].map(([key, label, credits, mode, duration_minutes, requires_verified, safety_note]) => ({
  key: key as string,
  label: label as string,
  credits: credits as number,
  mode: mode as "remote" | "in_person",
  duration_minutes: duration_minutes as number,
  requires_verified: requires_verified as boolean,
  safety_note: safety_note as string | null,
}));

type MockSenior = {
  id: number;
  first_name: string;
  age: number;
  city: string;
  languages: string[];
  interests: string[];
  needs: string[];
  org: string;
};

const S: Record<string, MockSenior> = {
  grace: {
    id: 1,
    first_name: "Grace",
    age: 79,
    city: "Kiambu",
    languages: ["Swahili", "Kikuyu"],
    interests: ["football", "radio dramas", "gardening"],
    needs: ["poor_eyesight"],
    org: "Nairobi Elder Care Network",
  },
  herbert: {
    id: 2,
    first_name: "Herbert",
    age: 84,
    city: "Munich",
    languages: ["German"],
    interests: ["football", "Christmas markets", "trains"],
    needs: ["wheelchair"],
    org: "Seniorenheim Schwabing",
  },
  jena: {
    id: 3,
    first_name: "Jena",
    age: 78,
    city: "Berlin",
    languages: ["German", "English"],
    interests: ["crosswords", "jazz"],
    needs: ["hearing_loss"],
    org: "Nachbarschaftshilfe Berlin",
  },
  wanjiku: {
    id: 4,
    first_name: "Wanjiku",
    age: 81,
    city: "Nyeri",
    languages: ["Swahili", "Kikuyu", "English"],
    interests: ["church choir", "tea farming"],
    needs: [],
    org: "Nairobi Elder Care Network",
  },
  fatma: {
    id: 5,
    first_name: "Fatma",
    age: 76,
    city: "Munich",
    languages: ["Turkish", "German"],
    interests: ["cooking", "TV series"],
    needs: [],
    org: "Caritas Munich",
  },
  achieng: {
    id: 6,
    first_name: "Achieng",
    age: 82,
    city: "Kisumu",
    languages: ["Luo", "Swahili", "English"],
    interests: ["church music", "fishing"],
    needs: ["hearing_loss"],
    org: "Nairobi Elder Care Network",
  },
  klaus: {
    id: 7,
    first_name: "Klaus",
    age: 80,
    city: "Munich",
    languages: ["German"],
    interests: ["chess", "history"],
    needs: ["poor_eyesight"],
    org: "Caritas Munich",
  },
  marianne: {
    id: 8,
    first_name: "Marianne",
    age: 90,
    city: "Munich",
    languages: ["German", "English"],
    interests: ["gardening", "old films"],
    needs: [],
    org: "Caritas Munich",
  },
  otieno: {
    id: 9,
    first_name: "Otieno",
    age: 85,
    city: "Mombasa",
    languages: ["Swahili", "English"],
    interests: ["news", "football"],
    needs: ["poor_eyesight"],
    org: "Coast Seniors Trust",
  },
  ingrid: {
    id: 10,
    first_name: "Ingrid",
    age: 88,
    city: "Hamburg",
    languages: ["German"],
    interests: ["quizzes", "sailing"],
    needs: [],
    org: "Hamburg Hilft",
  },
  rosa: {
    id: 11,
    first_name: "Rosa",
    age: 83,
    city: "Munich",
    languages: ["German", "Italian"],
    interests: ["baking", "plants"],
    needs: [],
    org: "Caritas Munich",
  },
  njeri: {
    id: 12,
    first_name: "Njeri",
    age: 74,
    city: "Nairobi",
    languages: ["Swahili", "English"],
    interests: ["markets", "radio"],
    needs: [],
    org: "Nairobi Elder Care Network",
  },
  gisela: {
    id: 13,
    first_name: "Gisela",
    age: 79,
    city: "Munich",
    languages: ["German"],
    interests: ["dogs", "walking"],
    needs: [],
    org: "Caritas Munich",
  },
  gerhard: {
    id: 14,
    first_name: "Gerhard",
    age: 86,
    city: "Munich",
    languages: ["German", "English"],
    interests: ["photography", "family"],
    needs: ["hearing_loss"],
    org: "Seniorenheim Schwabing",
  },
};

// [id, category, senior, title, description, days from today, hour, district, km, reason, flags]
type Row = [
  number,
  string,
  string,
  string,
  string,
  number,
  number,
  string | null,
  number | null,
  string,
  string?,
];
const ROWS: Row[] = [
  [
    101,
    "chat",
    "grace",
    "Swahili chat with Grace",
    "Grace looks forward to her Thursday call. Ask her about the weekend football and her garden.",
    5,
    13,
    null,
    null,
    "Speaks Swahili, likes football, free Thursdays",
    "regular",
  ],
  [
    102,
    "reading",
    "herbert",
    "Read the football results to Herr Weber",
    "Herbert can't read small print any more. Read him the Bundesliga results and talk about his team.",
    1,
    10,
    null,
    null,
    "Speaks German, likes football",
    "picked",
  ],
  [
    103,
    "tech",
    "wanjiku",
    "Show Wanjiku how to video call her grandson in Canada",
    "Her grandson sent her a phone. Walk her through answering and starting a video call, slowly.",
    2,
    15,
    null,
    null,
    "Speaks Swahili and English, free weekends",
    "picked",
  ],
  [
    104,
    "letters",
    "fatma",
    "Help Fatma understand a letter from her health insurance",
    "She got a long letter and isn't sure what it asks for. Read it with her and explain it in simple words.",
    3,
    11,
    null,
    null,
    "Speaks German, free Tuesday mornings",
    "picked",
  ],
  [
    105,
    "chat",
    "achieng",
    "Chat with Achieng about church music",
    "Achieng sings in her church choir and loves to talk about it. Speak a little louder, she hears less well.",
    2,
    9,
    null,
    null,
    "Speaks Swahili, likes music",
  ],
  [
    106,
    "reading",
    "ingrid",
    "Play a quiz with Ingrid",
    "Ingrid loves quiz shows. Bring a few questions and let her win sometimes.",
    4,
    16,
    null,
    null,
    "Speaks German, free afternoons",
  ],
  [
    107,
    "chat",
    "jena",
    "Phone chat with Jena on Sunday afternoon",
    "Jena likes jazz and crosswords. A relaxed chat over coffee, on the phone.",
    1,
    15,
    null,
    null,
    "Speaks English and German",
  ],
  [
    108,
    "tech",
    "klaus",
    "Make the text bigger on Klaus's new phone",
    "Klaus has trouble reading his screen. Help him change the text size and set up his contacts.",
    6,
    14,
    null,
    null,
    "Speaks German, free weekdays",
  ],
  [
    109,
    "letters",
    "njeri",
    "Fill in a pension form with Njeri",
    "Njeri needs help reading the questions on her pension form. She fills it in herself.",
    3,
    10,
    null,
    null,
    "Speaks Swahili and English",
  ],
  [
    110,
    "reading",
    "otieno",
    "Read the morning headlines to Otieno",
    "Otieno used to read the paper every day. Read him the main stories and the football.",
    7,
    8,
    null,
    null,
    "Speaks Swahili, likes football",
  ],
  [
    111,
    "chat",
    "marianne",
    "Chat with Marianne about her garden",
    "Marianne is 90 and still grows tomatoes on her balcony. She loves to hear about young people's plans.",
    8,
    17,
    null,
    null,
    "Speaks German, likes gardening",
  ],
  [
    112,
    "christmas",
    "herbert",
    "Help Herbert hang his Christmas lights",
    "Herbert wants his window to sparkle like every year. Hang a string of lights and a star with him.",
    4,
    15,
    "Schwabing",
    1.2,
    "Speaks German, lives nearby",
  ],
  [
    113,
    "evening",
    "jena",
    "Keep Jena company on Friday evening while her daughter works a night shift",
    "Jena doesn't like being alone at night. Watch a film or play cards. Her daughter is reachable by phone.",
    6,
    19,
    "Prenzlauer Berg",
    2.4,
    "Speaks German and English",
  ],
  [
    114,
    "errands",
    "fatma",
    "Pick up Fatma's prescription at the pharmacy",
    "The pharmacy is around the corner. Fatma has paid already, just bring it to her flat.",
    1,
    12,
    "Maxvorstadt",
    0.8,
    "Speaks German, lives nearby",
  ],
  [
    115,
    "errands",
    "klaus",
    "Bring Klaus his groceries from the market",
    "A short list: bread, milk, apples. Klaus gives you the money before you go.",
    2,
    10,
    "Haidhausen",
    2.1,
    "Speaks German",
  ],
  [
    116,
    "visit",
    "marianne",
    "Coffee and photo albums with Marianne",
    "Marianne wants to show someone her old travel photos. Coffee and cake are on her.",
    3,
    15,
    "Bogenhausen",
    3.4,
    "Speaks German, likes old films",
  ],
  [
    117,
    "walk",
    "herbert",
    "Wheelchair walk in the Englischer Garten with Herbert",
    "Push Herbert along the flat paths to the Chinese Tower and back. Staff help him into the chair.",
    5,
    11,
    "Schwabing",
    1.2,
    "Speaks German, lives nearby",
  ],
  [
    118,
    "household",
    "rosa",
    "Repot Rosa's plants and hang new curtains",
    "Rosa can't lift the pots any more. Small pots only, and curtains at window height.",
    7,
    14,
    "Neuhausen",
    2.6,
    "Speaks German, likes plants",
  ],
  [
    119,
    "appointment",
    "klaus",
    "Go with Klaus to his eye doctor",
    "Klaus gets nervous at the doctor. Take the tram with him and wait together.",
    9,
    9,
    "Sendling",
    3.0,
    "Speaks German",
  ],
  [
    120,
    "event",
    "herbert",
    "Help at the Christmas party in Herbert's care home",
    "Serve biscuits, sing along and keep residents company. Staff run the party.",
    12,
    15,
    "Schwabing",
    1.2,
    "Speaks German, likes music",
  ],
  [
    121,
    "christmas",
    "rosa",
    "Bake Christmas biscuits with Rosa",
    "Rosa has a family recipe for vanilla crescents and wants a helper in the kitchen.",
    10,
    14,
    "Neuhausen",
    2.6,
    "Speaks German, likes cooking",
  ],
  [
    122,
    "walk",
    "gisela",
    "Walk Gisela's dog in the Westpark",
    "Gisela's knee hurts. Walk with her and her calm old dog Bruno around the lake.",
    4,
    10,
    "Westend",
    2.9,
    "Speaks German",
  ],
  [
    123,
    "tech",
    "gerhard",
    "Set up the new tablet for Gerhard",
    "Gerhard got a tablet for Christmas photos. Connect it to the Wi-Fi and show him the photo app.",
    8,
    15,
    "Schwabing",
    1.4,
    "Speaks German and English",
  ],
  [
    124,
    "visit",
    "gerhard",
    "Look at family photos with Gerhard",
    "Gerhard loves to tell stories about his photos. Speak clearly, he hears less well.",
    11,
    16,
    "Schwabing",
    1.4,
    "Speaks German",
  ],
];

function startsAt(days: number, hour: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

const catOf = (key: string) => CATEGORIES.find((c) => c.key === key)!;

const TASKS = ROWS.map(
  ([id, cat, s, title, description, days, hour, district, km, reason, flag]) => {
    const c = catOf(cat);
    const senior = S[s];
    return {
      id,
      senior_id: senior.id,
      category: cat,
      title,
      description,
      mode: c.mode,
      starts_at: startsAt(days, hour),
      duration_minutes: c.duration_minutes,
      credits: c.credits,
      requires_verified: c.requires_verified,
      city: senior.city,
      district,
      status: "open",
      senior_first_name: senior.first_name,
      senior_age: senior.age,
      senior_city: senior.city,
      senior_languages: senior.languages,
      senior_interests: senior.interests,
      senior_accessibility_needs: senior.needs,
      coordinator_organisation: senior.org,
      score: 10 - (id % 10) * 0.3,
      reason,
      distance_km: km,
      picked_for_you: flag === "picked",
      regular: flag === "regular",
    };
  },
);

type MockMatch = {
  id: number;
  request_id: number;
  volunteer_id: number;
  status: string;
  reason: string;
  session_id: number | null;
  session_status: string | null;
  credits_awarded: number | null;
  task: Record<string, unknown>;
};

const pastTask = (id: number, cat: string, s: string, title: string, days: number) => ({
  ...TASKS[0],
  id,
  category: cat,
  title,
  description: "",
  mode: catOf(cat).mode,
  credits: catOf(cat).credits,
  duration_minutes: catOf(cat).duration_minutes,
  senior_id: S[s].id,
  senior_first_name: S[s].first_name,
  senior_age: S[s].age,
  senior_city: S[s].city,
  starts_at: startsAt(days, 13),
  status: "done",
});

const taskState = {
  nextMatch: 900,
  nextSession: 700,
  sessions: new Map<number, { match_id: number; started: string; ended: string | null }>(),
  matches: [
    {
      id: 801,
      request_id: 81,
      volunteer_id: 1,
      status: "accepted",
      reason: "Speaks Swahili, likes football",
      session_id: 601,
      session_status: "confirmed",
      credits_awarded: 10,
      task: pastTask(81, "chat", "grace", "Swahili chat with Grace", -2),
    },
    {
      id: 802,
      request_id: 82,
      volunteer_id: 1,
      status: "accepted",
      reason: "Speaks Swahili, likes football",
      session_id: 602,
      session_status: "ended",
      credits_awarded: null,
      task: pastTask(82, "reading", "otieno", "Read the football results to Otieno", -1),
    },
  ] as MockMatch[],
};

function mockVolunteer(id: number) {
  return volunteers.find((v) => v.id === id) ?? volunteers[0];
}

function boardFor(volunteerId: number, category?: string | null) {
  const v = mockVolunteer(volunteerId);
  const taken = new Set(
    taskState.matches
      .filter((m) => !["rejected", "declined"].includes(m.status))
      .map((m) => m.request_id),
  );
  const all = TASKS.filter((t) => !taken.has(t.id))
    .filter((t) => t.senior_languages.some((l) => v.languages.includes(l)))
    .map((t) => {
      const eligible = !t.requires_verified || v.verified;
      return { ...t, eligible, locked_reason: eligible ? null : "Verified volunteers only" };
    });
  const rank = (t: (typeof all)[number]) =>
    t.regular ? 0 : t.picked_for_you ? 1 : t.eligible ? 2 : 3;
  all.sort((a, b) => rank(a) - rank(b) || b.score - a.score);
  return {
    categories: CATEGORIES.map((c) => ({
      key: c.key,
      label: c.label,
      count: all.filter((t) => t.category === c.key).length,
    })),
    tasks: category ? all.filter((t) => t.category === category) : all,
  };
}

function taskSession(id: number) {
  const s = taskState.sessions.get(id)!;
  const m = taskState.matches.find((x) => x.id === s.match_id)!;
  return {
    id,
    match_id: m.id,
    request_id: m.request_id,
    type: m.task.mode === "remote" ? "call" : "visit",
    volunteer_id: m.volunteer_id,
    senior_first_name: m.task.senior_first_name,
    jitsi_url: m.task.mode === "remote" ? `https://meet.jit.si/mzee-${id}` : null,
    status: s.ended ? "ended" : "live",
    started_at: s.started,
    ended_at: s.ended,
    duration_seconds: s.ended
      ? Math.round((Date.parse(s.ended) - Date.parse(s.started)) / 1000)
      : null,
    rating: null,
    credits_awarded: 0,
  };
}

// Returns undefined when the path is not a task board route
function taskMock(path: string, method: string, body: Record<string, unknown>): unknown {
  const url = new URL(path, "http://mock");
  const p = url.pathname;
  let m: RegExpMatchArray | null;

  if (p === "/categories") return CATEGORIES;
  if ((m = p.match(/^\/volunteers\/(\d+)\/board$/)))
    return boardFor(Number(m[1]), url.searchParams.get("category"));
  if ((m = p.match(/^\/volunteers\/(\d+)\/tasks$/)))
    return taskState.matches.filter((x) => x.volunteer_id === Number(m![1])).reverse();
  if ((m = p.match(/^\/requests\/(\d+)\/claim$/)) && method === "POST") {
    const taskId = Number(m[1]);
    const volunteerId = Number(body.volunteer_id);
    const t = boardFor(volunteerId).tasks.find((x) => x.id === taskId);
    if (!t) throw new ApiError(409, "Someone else just took this task.");
    if (!t.eligible)
      throw new ApiError(
        403,
        "Only verified volunteers can help in person. Ask your coordinator about getting verified.",
      );
    const row: MockMatch = {
      id: taskState.nextMatch++,
      request_id: taskId,
      volunteer_id: volunteerId,
      status: t.mode === "remote" ? "accepted" : "pending_approval",
      reason: t.reason,
      session_id: null,
      session_status: null,
      credits_awarded: null,
      task: { ...t, status: "claimed" },
    };
    taskState.matches.push(row);
    return row;
  }
  if (p === "/sessions" && method === "POST") {
    const row = taskState.matches.find((x) => x.id === body.match_id);
    if (!row) return undefined;
    if (row.status !== "accepted") throw new ApiError(409, "This task is not booked yet.");
    if (row.session_id && taskState.sessions.has(row.session_id))
      return taskSession(row.session_id);
    const id = taskState.nextSession++;
    taskState.sessions.set(id, {
      match_id: row.id,
      started: new Date().toISOString(),
      ended: null,
    });
    row.session_id = id;
    row.session_status = "live";
    return taskSession(id);
  }
  if ((m = p.match(/^\/sessions\/(\d+)(\/end)?$/)) && taskState.sessions.has(Number(m[1]))) {
    const id = Number(m[1]);
    if (m[2]) {
      const s = taskState.sessions.get(id)!;
      s.ended ??= new Date().toISOString();
      taskState.matches.find((x) => x.id === s.match_id)!.session_status = "ended";
    }
    return taskSession(id);
  }
  return undefined;
}

// ---- end task board mock ----
