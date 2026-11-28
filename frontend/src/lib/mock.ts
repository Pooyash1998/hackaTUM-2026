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
    return { id: 1, reward_id: reward.id, credits_spent: reward.credit_price, status: "confirmed" };
  }
  throw new Error(`mock: no handler for ${method} ${path}`);
}
