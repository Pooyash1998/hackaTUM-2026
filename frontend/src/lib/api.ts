import type { Role } from "./identity";
import { mock } from "./mock";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
// Mock data when the backend is unreachable: always in dev, in prod only with NEXT_PUBLIC_API_MOCK=1
const MOCK_FALLBACK =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_API_MOCK === "1";

export type TimeWindow = { day: string; start: string; end: string };

export type Person = { id: number; name: string; subtitle?: string };

export type Volunteer = {
  id: number;
  name: string;
  age: number;
  country: string;
  city: string;
  languages: string[];
  interests: string[];
  verified: boolean;
};

export type MatchOffer = {
  id: number;
  request_id: number;
  volunteer_id: number;
  score: number;
  reason: string;
  status: "offered" | "accepted" | "declined" | "closed";
  request_type: "call" | "visit" | "event";
  time_window: TimeWindow;
  note?: string;
  senior_first_name: string;
  senior_age?: number | null;
  senior_country: string;
  senior_city?: string;
  senior_languages: string[];
  senior_interests: string[];
  session_id?: number | null;
  session_status?: "live" | "ended" | "confirmed" | "flagged" | null;
};

export type CallSession = {
  id: number;
  match_id: number;
  jitsi_url: string;
  senior_first_name?: string;
  started_at: string;
  ended_at: string | null;
  duration_seconds?: number | null;
  rating: "up" | "down" | null;
};

export type LedgerRow = {
  id: number;
  amount: number;
  kind: "earn" | "bonus" | "redeem";
  reason: string;
  created_at: string;
};

export type Wallet = {
  volunteer_id: number;
  balance: number;
  earned_this_week?: number;
  weekly_cap?: number;
  rows: LedgerRow[];
};

export type Reward = {
  id: number;
  name: string;
  description: string;
  icon: string;
  credit_price: number;
  region: string;
  stock: number;
};

export type Redemption = { id: number; reward_id: number; credits_spent: number; status: string };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch (e) {
    if (MOCK_FALLBACK) {
      console.warn(`[api] backend unreachable, using mock for ${path}`);
      return mock(path, init) as Promise<T>;
    }
    throw e;
  }
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {}
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

const post = <T>(path: string, body?: unknown) =>
  http<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

type Named = {
  id: number;
  name?: string;
  first_name?: string;
  organisation?: string;
  city?: string;
  country?: string;
};

export const api = {
  async people(role: Role): Promise<Person[]> {
    const path = { volunteer: "/volunteers", coordinator: "/coordinators", sponsor: "/sponsors" }[
      role
    ];
    const rows = await http<Named[]>(path);
    return rows.map((r) => ({
      id: r.id,
      name: r.name ?? r.first_name ?? `#${r.id}`,
      subtitle: [r.organisation, r.city, r.country].filter(Boolean).join(", "),
    }));
  },
  volunteer: (id: number) => http<Volunteer>(`/volunteers/${id}`),
  matches: (volunteerId: number) => http<MatchOffer[]>(`/volunteers/${volunteerId}/matches`),
  accept: (matchId: number) => post<MatchOffer>(`/matches/${matchId}/accept`),
  decline: (matchId: number) => post<MatchOffer>(`/matches/${matchId}/decline`),
  startSession: (matchId: number) => post<CallSession>("/sessions", { match_id: matchId }),
  session: (id: number) => http<CallSession>(`/sessions/${id}`),
  endSession: (id: number) => post<CallSession>(`/sessions/${id}/end`),
  wallet: (volunteerId: number) => http<Wallet>(`/volunteers/${volunteerId}/wallet`),
  rewards: () => http<Reward[]>("/rewards"),
  redeem: (volunteerId: number, rewardId: number) =>
    post<Redemption>("/redemptions", { volunteer_id: volunteerId, reward_id: rewardId }),
};
