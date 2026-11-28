"use client";

import { useEffect, useState } from "react";
import { GlassPanel, Surface } from "@/components/glass";
import { api, type Dashboard as DashboardData } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { RewardIcon } from "@/app/volunteer/shop/RewardIcon";

const POLL_MS = 5000;

const num = (n: number) => n.toLocaleString("en-GB");

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <Surface className="flex flex-col gap-1 py-5">
      <span className="text-4xl font-bold tracking-tight tabular-nums">{value}</span>
      <span className="font-medium text-ink-muted">{label}</span>
    </Surface>
  );
}

export function Dashboard() {
  const me = useIdentity();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "sponsor") return;
    let live = true;
    const load = () => {
      if (document.hidden) return;
      api
        .dashboard(meId)
        .then((d) => {
          if (!live) return;
          setData(d);
          setError(null);
        })
        .catch((e) => live && setError(plainError(e)));
    };
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [meId, me?.role]);

  const used = data && data.budget_credits > 0 ? data.credits_funded / data.budget_credits : 0;
  const maxCount = data ? Math.max(1, ...data.rewards_by_type.map((r) => r.count)) : 1;

  return (
    <>
      <GlassPanel className="flex flex-col gap-1 py-6 text-center">
        <p className="text-sm font-semibold tracking-wide uppercase">
          {data ? `${data.name} impact` : "Your impact"}
        </p>
        <p className="text-3xl font-bold tracking-tight">One budget. Two people helped.</p>
        <p className="font-medium">
          Seniors get company. Young people get closer to their own learning tools.
        </p>
      </GlassPanel>

      {error && (
        <Surface>
          <p className="font-semibold">Could not load your dashboard.</p>
          <p className="text-ink-muted">{error}</p>
        </Surface>
      )}

      {!data && !error && <p className="px-1 text-ink-muted">Loading...</p>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Stat value={num(data.credits_funded)} label="Credits funded" />
            <Stat value={num(data.hours_of_company)} label="Hours of company" />
            <Stat value={num(data.seniors_reached)} label="Seniors reached" />
            <Stat value={num(data.rewards_redeemed)} label="Rewards redeemed" />
          </div>

          <Surface className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-semibold">Budget used</h2>
              <span className="text-ink-muted tabular-nums">
                {num(data.credits_funded)} of {num(data.budget_credits)} credits
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={data.budget_credits}
              aria-valuenow={data.credits_funded}
              aria-label="Budget used"
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-border)]"
            >
              <div
                className="h-full rounded-full bg-[var(--glass-tint-primary)]"
                style={{ width: `${Math.min(100, Math.max(used > 0 ? 1 : 0, used * 100))}%` }}
              />
            </div>
            <p className="text-ink-muted">
              {num(data.sessions_confirmed)} confirmed sessions, {num(data.volunteers_supported)}{" "}
              volunteers supported, {num(data.credits_remaining)} credits left.
            </p>
          </Surface>

          {data.rewards_by_type.length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="px-1 text-sm font-semibold tracking-wide text-ink-muted uppercase">
                Rewards redeemed
              </h2>
              <Surface className="p-0!">
                <ul className="divide-y divide-[var(--surface-border)]">
                  {data.rewards_by_type.map((r) => (
                    <li key={r.reward_id} className="flex items-center gap-3 px-4 py-3">
                      <span className="shrink-0 text-ink-muted">
                        <RewardIcon icon={r.icon} />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="truncate font-medium">{r.name}</span>
                          <span className="shrink-0 text-lg font-semibold tabular-nums">
                            {r.count}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[var(--surface-border)]">
                          {r.count > 0 && (
                            <div
                              className="h-full rounded-full bg-[var(--glass-tint-primary)]"
                              style={{ width: `${(r.count / maxCount) * 100}%` }}
                            />
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </Surface>
            </section>
          )}
        </>
      )}
    </>
  );
}
