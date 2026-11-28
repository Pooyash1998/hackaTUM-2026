// Fake auth for the demo: accounts are seeded people, any password works.
import { API_URL, ApiError, api, type Person, type TimeWindow, type Volunteer } from "./api";
import { emailFor, setIdentity, type Identity, type Role } from "./identity";

export type Account = Identity & { email: string; subtitle: string };

export const ROLE_LABEL: Record<Role, string> = {
  volunteer: "Volunteer",
  coordinator: "Coordinator",
  sponsor: "Sponsor",
};

// Amani, Grace's coordinator and the main sponsor
const DEMO: { role: Role; name: string; id: number; subtitle: string }[] = [
  { role: "volunteer", name: "Amani", id: 1, subtitle: "Volunteer, Munich" },
  {
    role: "coordinator",
    name: "Wanjiru Kamau",
    id: 1,
    subtitle: "Coordinator, Nairobi Elder Care Network",
  },
  { role: "sponsor", name: "IMC", id: 1, subtitle: "Sponsor, funds the reward shop" },
];

export const fakeLatency = () => new Promise((r) => setTimeout(r, 600 + Math.random() * 300));

const toAccount = (role: Role, p: { id: number; name: string }, subtitle: string): Account => ({
  role,
  id: p.id,
  name: p.name,
  email: emailFor(p.name),
  subtitle,
});

export const STATIC_DEMO: Account[] = DEMO.map((d) => toAccount(d.role, d, d.subtitle));

const ROLES: Role[] = ["volunteer", "coordinator", "sponsor"];
let everyone: Promise<Record<Role, Person[]>> | null = null;

function loadEveryone() {
  everyone ??= Promise.allSettled(ROLES.map((r) => api.people(r))).then((res) => {
    const out = {} as Record<Role, Person[]>;
    ROLES.forEach((r, i) => {
      const x = res[i];
      out[r] = x.status === "fulfilled" ? x.value : [];
    });
    return out;
  });
  return everyone;
}

// Demo accounts with ids looked up by name (falls back to the seeded ids)
export async function demoAccounts(): Promise<Account[]> {
  const all = await loadEveryone();
  return DEMO.map((d) => {
    const p = all[d.role].find((x) => x.name === d.name) ?? d;
    return toAccount(d.role, p, d.subtitle);
  });
}

// A few more people for the "Continue with Google" chooser
export async function chooserAccounts(): Promise<Account[]> {
  const [demo, all] = await Promise.all([demoAccounts(), loadEveryone()]);
  const extra = all.volunteer
    .filter((p) => !demo.some((d) => d.role === "volunteer" && d.id === p.id))
    .slice(0, 2)
    .map((p) => toAccount("volunteer", p, `Volunteer${p.subtitle ? `, ${p.subtitle}` : ""}`));
  return [...demo, ...extra];
}

const slug = (s: string) => emailFor(s).split("@")[0].replace(/\./g, "");

// Any email works: match a seeded person by email prefix, else Amani
export async function accountForEmail(email: string): Promise<Account> {
  const local = slug(email.split("@")[0]);
  const all = await loadEveryone();
  if (local.length >= 2) {
    for (const exact of [true, false]) {
      for (const role of ROLES) {
        const p = all[role].find((x) =>
          exact ? slug(x.name) === local : slug(x.name).startsWith(local),
        );
        if (p)
          return toAccount(role, p, `${ROLE_LABEL[role]}${p.subtitle ? `, ${p.subtitle}` : ""}`);
      }
    }
  }
  return (await demoAccounts())[0];
}

// Stores the session and returns where to go next
export function signIn(a: Identity) {
  setIdentity({ role: a.role, id: a.id, name: a.name, email: a.email ?? emailFor(a.name) });
  return `/${a.role}`;
}

export type VolunteerSignup = {
  name: string;
  age: number;
  country: string;
  city: string;
  languages: string[];
  interests: string[];
  availability: TimeWindow[];
};

export async function createVolunteer(body: VolunteerSignup): Promise<Volunteer> {
  const res = await fetch(`${API_URL}/volunteers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const b = await res.json();
      if (typeof b.detail === "string") detail = b.detail;
    } catch {}
    throw new ApiError(res.status, detail);
  }
  return res.json();
}
