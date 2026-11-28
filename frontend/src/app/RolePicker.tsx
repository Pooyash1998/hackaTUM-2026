"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GlassButton, GlassSheet } from "@/components/glass";
import { api, type Person } from "@/lib/api";
import { setIdentity, type Role } from "@/lib/identity";

const ROLES: { role: Role; title: string; hint: string }[] = [
  { role: "volunteer", title: "Volunteer", hint: "Call a senior, earn credits" },
  { role: "coordinator", title: "Coordinator", hint: "Post requests, confirm calls" },
  { role: "sponsor", title: "Sponsor", hint: "See your impact" },
];

export function RolePicker() {
  const router = useRouter();
  const [role, setRole] = useState<Role | null>(null);
  const [people, setPeople] = useState<Person[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!role) return;
    let live = true;
    setPeople(null);
    setError(null);
    api
      .people(role)
      .then((p) => live && setPeople(p))
      .catch(() => live && setError("Can't reach the server. Is the backend running?"));
    return () => {
      live = false;
    };
  }, [role]);

  function pick(p: Person) {
    if (!role) return;
    setIdentity({ role, id: p.id, name: p.name });
    router.push(`/${role}`);
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        {ROLES.map((r) => (
          <GlassButton
            key={r.role}
            size="lg"
            block
            className="!justify-between !rounded-[var(--glass-radius)] py-4 text-left"
            onClick={() => setRole(r.role)}
          >
            <span className="flex flex-col">
              <span className="text-xl">{r.title}</span>
              <span className="text-sm font-normal opacity-80">{r.hint}</span>
            </span>
            <span aria-hidden>›</span>
          </GlassButton>
        ))}
      </div>

      <GlassSheet open={role !== null} onClose={() => setRole(null)} title="Pick a person">
        {error && <p className="text-ink-muted">{error}</p>}
        {!people && !error && <p className="text-ink-muted">Loading...</p>}
        <ul className="flex flex-col divide-y divide-[var(--surface-border)]">
          {people?.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => pick(p)}
                className="flex min-h-14 w-full flex-col items-start justify-center rounded-xl px-2 py-2 text-left hover:bg-black/5 dark:hover:bg-white/5"
              >
                <span className="font-semibold">{p.name}</span>
                {p.subtitle && <span className="text-sm text-ink-muted">{p.subtitle}</span>}
              </button>
            </li>
          ))}
        </ul>
      </GlassSheet>
    </>
  );
}
