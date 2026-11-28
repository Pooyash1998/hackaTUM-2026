// Dev-only stand-in for the backend. Shapes mirror lib/api.ts.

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

export async function mock(path: string, init?: RequestInit): Promise<unknown> {
  const method = init?.method ?? "GET";
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  await new Promise((r) => setTimeout(r, 150));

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
