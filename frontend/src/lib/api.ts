import type { Role } from "./identity";
import { mock } from "./mock";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
// Mock data when the backend is unreachable: always in dev, in prod only with NEXT_PUBLIC_API_MOCK=1
const MOCK_FALLBACK =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_API_MOCK === "1";
// Backend-free demo: mock on and no API URL set, so never touch the network
const MOCK_ONLY = process.env.NEXT_PUBLIC_API_MOCK === "1" && !process.env.NEXT_PUBLIC_API_URL;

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

export type SessionStatus = "live" | "ended" | "confirmed" | "flagged";

export type Coordinator = {
  id: number;
  name: string;
  organisation: string;
  country: string;
  visit_radius_km: number;
};

export type Senior = {
  id: number;
  first_name: string;
  age: number | null;
  country: string;
  city: string;
  languages: string[];
  interests: string[];
  accessibility_needs: string[];
  availability: TimeWindow[];
  coordinator_id: number;
  consent_recorded: boolean;
};

export type SeniorCreate = Omit<Senior, "id" | "age" | "city" | "availability"> & {
  age?: number | null;
  city?: string;
  availability?: TimeWindow[];
};

export type SessionRow = {
  id: number;
  match_id: number;
  request_id: number;
  type: "call" | "visit" | "event";
  volunteer_id: number;
  volunteer_name: string;
  senior_id: number;
  senior_first_name: string;
  coordinator_id: number;
  jitsi_url: string | null;
  status: SessionStatus;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number | null;
  rating: "up" | "down" | null;
  credits_awarded: number;
};

export type ConfirmResult = {
  session: SessionRow;
  credits_awarded: number;
  bonus_awarded: boolean;
  capped: boolean;
  balance: number;
};

export type RequestCreate = {
  senior_id: number;
  type: "call" | "visit";
  language: string;
  time_window: TimeWindow;
  note: string;
};

export type RequestedMatch = MatchOffer & { volunteer_name: string };

export type RequestResult = {
  request: {
    id: number;
    senior_id: number;
    senior_first_name: string;
    status: "open" | "matched" | "done" | "unmatched";
    time_label: string;
  };
  matches: RequestedMatch[];
};

// ---- Coordinator task board types (approvals, post a task). Category, Task, TaskMode live in the task board block ----

// Task as embedded in an approval row; senior detail fields are optional here
export type ApprovalTask = Omit<
  Task,
  "senior_age" | "senior_languages" | "senior_interests" | "senior_accessibility_needs" | "status"
> &
  Partial<Pick<Task, "senior_age" | "senior_languages">> & {
    senior_country?: string;
    status: string;
  };

export type ApprovalVolunteer = {
  id?: number;
  name: string;
  age: number | null;
  city: string;
  verified: boolean;
  languages: string[];
  skills: string[];
  sessions_done: number;
  thumbs_up_rate: number | null; // 0..1
};

export type Approval = {
  id: number; // match id
  request_id: number;
  volunteer_id: number;
  status: string;
  reason?: string;
  created_at?: string;
  task: ApprovalTask;
  volunteer: ApprovalVolunteer;
};

export type TaskCreate = {
  senior_id: number;
  category: string;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  mode: TaskMode;
  language: string;
  // legacy fields, derived from the above
  type: "call" | "visit" | "event";
  time_window: TimeWindow;
  note: string;
};

export type TaskResult = {
  request: RequestResult["request"] & Partial<ApprovalTask>;
  matches: RequestedMatch[];
};

type Loose = Record<string, unknown>;

// Accepts nested {task, volunteer} or flat match rows
function toApproval(row: Loose): Approval {
  const flat = row as Loose & Approval;
  const task = (row.task ?? row.request) as ApprovalTask | undefined;
  const v = row.volunteer as ApprovalVolunteer | undefined;
  return {
    ...flat,
    task: task ?? {
      id: flat.request_id,
      senior_id: row.senior_id as number,
      senior_first_name: row.senior_first_name as string,
      senior_country: row.senior_country as string,
      category: row.category as string,
      title: (row.title as string) ?? "",
      description: (row.description as string) ?? "",
      mode: (row.mode as TaskMode) ?? "in_person",
      starts_at: row.starts_at as string,
      duration_minutes: (row.duration_minutes as number) ?? 60,
      credits: (row.credits as number) ?? 0,
      requires_verified: Boolean(row.requires_verified),
      city: (row.city as string) ?? (row.senior_city as string) ?? null,
      district: (row.district as string) ?? null,
      status: "claimed",
    },
    volunteer: v ?? {
      id: flat.volunteer_id,
      name: (row.volunteer_name as string) ?? "A volunteer",
      age: (row.volunteer_age as number) ?? null,
      city: (row.volunteer_city as string) ?? "",
      verified: Boolean(row.volunteer_verified),
      languages: (row.volunteer_languages as string[]) ?? [],
      skills: (row.volunteer_skills as string[]) ?? [],
      sessions_done: (row.sessions_done as number) ?? 0,
      thumbs_up_rate: (row.thumbs_up_rate as number) ?? null,
    },
  };
}

// ---- end coordinator task board types ----

export type Dashboard = {
  sponsor_id: number;
  name: string;
  budget_credits: number;
  credits_funded: number;
  credits_remaining: number;
  credits_redeemed: number;
  hours_of_company: number;
  sessions_confirmed: number;
  seniors_reached: number;
  volunteers_supported: number;
  rewards_redeemed: number;
  rewards_by_type: { reward_id: number; name: string; icon: string; count: number }[];
  weekly?: WeekPoint[];
  by_category?: { category: string; label: string; sessions: number; hours: number }[];
  by_country?: { country: string; seniors: number; sessions: number }[];
  recent?: ImpactEvent[];
};

export type WeekPoint = { week_start: string; credits: number; hours: number; sessions: number };

export type ImpactEvent = {
  kind: "session" | "redemption";
  at: string;
  volunteer_id: number;
  volunteer_name: string;
  senior_id: number | null;
  senior_name: string | null;
  category: string | null;
  title: string | null;
  credits: number;
  reward_name: string | null;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function http<T>(path: string, init?: RequestInit): Promise<T> {
  if (MOCK_ONLY) return mock(path, init) as Promise<T>;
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
  coordinator: (id: number) => http<Coordinator>(`/coordinators/${id}`),
  pendingSessions: (coordinatorId: number) =>
    http<SessionRow[]>(`/coordinators/${coordinatorId}/sessions`),
  confirmSession: (id: number, rating: "up" | "down", coordinatorId?: number) =>
    post<ConfirmResult>(`/sessions/${id}/confirm`, { rating, coordinator_id: coordinatorId }),
  seniors: (coordinatorId: number) => http<Senior[]>(`/seniors?coordinator_id=${coordinatorId}`),
  addSenior: (body: SeniorCreate) => post<Senior>("/seniors", body),
  postRequest: (body: RequestCreate) => post<RequestResult>("/requests", body),
  // ---- coordinator task board: approvals, post a task (categories: taskApi.categories) ----
  approvals: (coordinatorId: number) =>
    http<Loose[]>(`/coordinators/${coordinatorId}/approvals`).then((rows) => rows.map(toApproval)),
  approve: (matchId: number, coordinatorId?: number) =>
    post<Loose>(`/matches/${matchId}/approve`, { coordinator_id: coordinatorId }),
  reject: (matchId: number, coordinatorId?: number) =>
    post<Loose>(`/matches/${matchId}/reject`, { coordinator_id: coordinatorId }),
  postTask: (body: TaskCreate) => post<TaskResult>("/requests", body),
  // ---- end coordinator task board ----
  dashboard: (sponsorId: number) => http<Dashboard>(`/sponsors/${sponsorId}/dashboard`),
};

// ---- Task board: categories, board, claim, my tasks (volunteer side) ----

export type TaskMode = "remote" | "in_person";

export type Category = {
  key: string;
  label: string;
  credits: number;
  mode: TaskMode;
  duration_minutes: number;
  requires_verified: boolean;
  safety_note: string | null;
};

export type Task = {
  id: number;
  senior_id: number;
  category: string;
  title: string;
  description: string;
  mode: TaskMode;
  starts_at: string;
  duration_minutes: number;
  credits: number;
  requires_verified: boolean;
  city: string | null;
  district: string | null;
  status: "open" | "claimed" | "done" | "cancelled";
  language?: string | null;
  senior_first_name: string;
  senior_age: number | null;
  senior_city?: string | null;
  senior_languages: string[];
  senior_interests: string[];
  senior_accessibility_needs: string[];
  coordinator_id?: number | null;
  coordinator_organisation?: string | null;
};

export type BoardTask = Task & {
  score: number;
  reason: string;
  distance_km: number | null;
  eligible: boolean;
  locked_reason: string | null;
  picked_for_you: boolean;
  regular: boolean;
};

export type Board = {
  categories: { key: string; label: string; count: number }[];
  tasks: BoardTask[];
};

export type ClaimStatus =
  "offered" | "accepted" | "pending_approval" | "rejected" | "declined" | "closed";

// A volunteer's match with its task embedded
export type MyTask = {
  id: number;
  request_id: number;
  volunteer_id: number;
  status: ClaimStatus;
  reason?: string;
  session_id?: number | null;
  session_status?: SessionStatus | null;
  credits_awarded?: number | null;
  task: Task;
};

export const taskApi = {
  categories: () => http<Category[]>("/categories"),
  board: (volunteerId: number, category?: string) =>
    http<Board>(
      `/volunteers/${volunteerId}/board${category ? `?category=${encodeURIComponent(category)}` : ""}`,
    ),
  claim: (requestId: number, volunteerId: number) =>
    post<MyTask>(`/requests/${requestId}/claim`, { volunteer_id: volunteerId }),
  myTasks: (volunteerId: number) => http<MyTask[]>(`/volunteers/${volunteerId}/tasks`),
  // Org name for "X will confirm you soon"
  async coordinatorOrg(task: Task): Promise<string | null> {
    if (task.coordinator_organisation) return task.coordinator_organisation;
    try {
      const coordinatorId =
        task.coordinator_id ?? (await http<Senior>(`/seniors/${task.senior_id}`)).coordinator_id;
      return (await http<Coordinator>(`/coordinators/${coordinatorId}`)).organisation;
    } catch {
      return null;
    }
  },
};

// ---- end task board ----
