"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GlassButton, GlassSheet } from "@/components/glass";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { api, type Person } from "@/lib/api";
import { setIdentity, type Role } from "@/lib/identity";

const ROLES: { role: Role; title: string; hint: string; icon: LineIconName; sheet: string }[] = [
  {
    role: "volunteer",
    title: "Volunteer",
    hint: "Call a senior, earn credits",
    icon: "heart",
    sheet: "Pick a volunteer",
  },
  {
    role: "coordinator",
    title: "Coordinator",
    hint: "Post requests, confirm calls",
    icon: "clipboard",
    sheet: "Pick a coordinator",
  },
  {
    role: "sponsor",
    title: "Sponsor",
    hint: "See your impact",
    icon: "chart",
    sheet: "Pick a sponsor",
  },
];

// Demo people, shown first (Wanjiru Kamau is Grace's coordinator)
const PINNED = ["Amani", "Wanjiru Kamau", "IMC"];
const SEARCH_FROM = 10;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

function PersonRow({ p, onPick }: { p: Person; onPick: (p: Person) => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onPick(p)}
        className="flex min-h-14 w-full items-center gap-3 rounded-control px-2 py-2 text-left transition-colors hover:bg-[var(--glass-fill-strong)]"
      >
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-subtle text-xs font-medium text-ink-muted"
        >
          {initials(p.name)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{p.name}</span>
          {p.subtitle && <span className="truncate text-sm text-ink-muted">{p.subtitle}</span>}
        </span>
        <LineIcon name="chevronRight" className="size-4 shrink-0 text-ink-muted" />
      </button>
    </li>
  );
}

function Group({
  label,
  people,
  onPick,
}: {
  label?: string;
  people: Person[];
  onPick: (p: Person) => void;
}) {
  if (people.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      {label && <p className="px-2 pt-2 text-xs font-medium text-ink-muted">{label}</p>}
      <ul className="flex flex-col">
        {people.map((p) => (
          <PersonRow key={p.id} p={p} onPick={onPick} />
        ))}
      </ul>
    </div>
  );
}

export function RolePicker() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!role) return;
    let live = true;
    setPeople(null);
    setError(null);
    setQuery("");
    api
      .people(role)
      .then((p) => live && setPeople(p))
      .catch(() => live && setError("Can't reach the server. Is the backend running?"));
    return () => {
      live = false;
    };
  }, [role]);

  const { pinned, rest } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const all = (people ?? []).filter(
      (p) => !q || `${p.name} ${p.subtitle ?? ""}`.toLowerCase().includes(q),
    );
    if (q) return { pinned: [], rest: all };
    const pinned = PINNED.flatMap((n) => all.filter((p) => p.name === n));
    return { pinned, rest: all.filter((p) => !pinned.includes(p)) };
  }, [people, query]);

  function pick(p: Person) {
    if (!role) return;
    setIdentity({ role, id: p.id, name: p.name });
    router.push(`/${role}`);
  }

  const current = ROLES.find((r) => r.role === role);
  const searchable = (people?.length ?? 0) >= SEARCH_FROM;

  return (
    <>
      <div className="flex flex-col gap-3">
        {ROLES.map((r) => (
          <GlassButton
            key={r.role}
            block
            className="min-h-16 justify-start! gap-4! rounded-glass! px-4! py-3 text-left"
            onClick={() => setRole(r.role)}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-line bg-subtle text-ink">
              <LineIcon name={r.icon} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-base font-medium">{r.title}</span>
              <span className="text-sm font-normal text-ink-muted">{r.hint}</span>
            </span>
            <LineIcon name="chevronRight" className="size-4 shrink-0 text-ink-muted" />
          </GlassButton>
        ))}
      </div>

      <GlassSheet
        open={role !== null}
        onClose={() => setRole(null)}
        title={current?.sheet ?? "Pick a person"}
      >
        {error && <p className="text-sm text-ink-muted">{error}</p>}
        {!people && !error && <p className="text-sm text-ink-muted">Loading...</p>}

        {searchable && (
          <label className="relative block">
            <span className="sr-only">Search</span>
            <LineIcon
              name="search"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${people?.length} people by name or city`}
              autoComplete="off"
              className="h-11 w-full rounded-control border border-line bg-[var(--surface)] pr-3 pl-9 text-base text-ink placeholder:text-ink-muted focus-visible:border-ink focus-visible:outline-none"
            />
          </label>
        )}

        {people && (
          <div className={searchable ? "-mx-2 h-[min(56dvh,30rem)] overflow-y-auto" : "-mx-2"}>
            <Group label={pinned.length ? "Suggested" : undefined} people={pinned} onPick={pick} />
            <Group label={pinned.length ? "Everyone" : undefined} people={rest} onPick={pick} />
            {pinned.length + rest.length === 0 && (
              <p className="px-2 py-6 text-center text-sm text-ink-muted">
                No one matches &quot;{query.trim()}&quot;.
              </p>
            )}
          </div>
        )}
      </GlassSheet>
    </>
  );
}
