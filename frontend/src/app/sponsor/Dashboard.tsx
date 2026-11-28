"use client";

import { useEffect, useState } from "react";
import { Avatar, SeniorAvatar } from "@/components/Avatar";
import { GlassPanel, Surface } from "@/components/glass";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { api, type Dashboard as DashboardData, type ImpactEvent } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { REWARD_CAT, RewardIcon } from "@/app/volunteer/shop/RewardIcon";
import { BarList, WeeklyBars } from "./charts";
import { timeAgo } from "./feed";

const POLL_MS = 5000;
const num = (n: number) => Math.round(n).toLocaleString("en-GB");
const VERB: Record<string, string> = {
  call: "called",
  visit: "visited",
  event: "joined an event with",
};

function Stat({
  icon,
  label,
  value,
  sub,
}: {
  icon: LineIconName;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Surface className="flex flex-col gap-1 p-4 md:p-5">
      <span className="mb-2 flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand">
        <LineIcon name={icon} className="size-5" />
      </span>
      <span className="text-sm font-medium text-ink-muted">{label}</span>
      <span className="font-display text-3xl font-semibold tracking-tight text-heading tabular-nums md:text-4xl">
        {value}
      </span>
      <span className="text-xs text-ink-muted md:text-sm">{sub}</span>
    </Surface>
  );
}

function Feed({ rows }: { rows: ImpactEvent[] }) {
  if (rows.length === 0)
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand">
          <LineIcon name="heart" className="size-6" />
        </span>
        <p className="text-ink-muted">Confirmed calls will show up here as they happen.</p>
      </div>
    );
  return (
    <ul className="flex flex-col divide-y divide-line">
      {rows.map((e, i) => (
        <li key={`${e.kind}-${e.at}-${i}`} className="flex items-center gap-3 py-3">
          <div className="flex shrink-0 -space-x-3">
            <Avatar
              id={e.volunteer_id}
              name={e.volunteer_name}
              size="md"
              className="[&_img]:ring-2 [&_img]:ring-white"
            />
            {e.kind === "session" && e.senior_id !== null && (
              <SeniorAvatar
                id={e.senior_id}
                name={e.senior_name ?? ""}
                size="md"
                className="[&_img]:ring-2 [&_img]:ring-white"
              />
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            {e.kind === "session" ? (
              <p className="truncate text-[15px]">
                <span className="font-semibold text-heading">{e.volunteer_name}</span>
                {" helped "}
                <span className="font-semibold text-heading">{e.senior_name}</span>
              </p>
            ) : (
              <p className="truncate text-[15px]">
                <span className="font-semibold text-heading">{e.volunteer_name}</span>
                {" got a "}
                <span className="font-semibold text-heading">{e.reward_name}</span>
              </p>
            )}
            <p className="truncate text-xs text-ink-muted">
              {e.kind === "session" ? `${e.title}, ` : "Learning tool, "}
              {timeAgo(e.at)}
            </p>
          </div>
          {e.kind === "session" ? (
            <span className="shrink-0 rounded-full bg-success-bg px-2.5 py-1 text-xs font-semibold text-success tabular-nums">
              +{e.credits}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand">
              <LineIcon name="gift" className="inline size-3.5" /> {e.credits}
            </span>
          )}
        </li>
      ))}
    </ul>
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
  const top = data?.rewards_by_type.find((r) => r.count === maxCount && r.count > 0);

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel
        variant="brand"
        className="grid gap-8 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[1.3fr_1fr] lg:items-end"
      >
        <span className="deco-plus top-8 right-1/3 text-white" />
        <span className="deco-plus right-10 bottom-1/2 scale-75 text-white" />
        <div className="relative z-10 flex flex-col gap-4">
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-white" />
            </span>
            {data ? `${data.name} impact, live` : "Your impact, live"}
          </span>
          <h1 className="font-display text-4xl leading-[1.02] font-semibold tracking-tight text-white! md:text-6xl">
            One budget.
            <br />
            Two people helped.
          </h1>
          <p className="max-w-lg text-white/85">
            Every credit you fund pays a young volunteer for time with a lonely senior, then turns
            into a learning tool.
          </p>
        </div>
        <div className="relative z-10 flex flex-col gap-3 rounded-[20px] bg-white/12 p-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-white/85">Budget used</span>
            <span className="text-sm text-white/75 tabular-nums">
              {data ? `${Math.round(used * 100)}%` : ""}
            </span>
          </div>
          <p className="font-display text-3xl font-semibold text-white tabular-nums">
            {data ? num(data.credits_funded) : "..."}
            <span className="text-base font-medium text-white/75">
              {" "}
              / {data ? num(data.budget_credits) : "..."} credits
            </span>
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={data?.budget_credits ?? 0}
            aria-valuenow={data?.credits_funded ?? 0}
            aria-label="Budget used"
            className="h-2.5 w-full overflow-hidden rounded-full bg-white/20"
          >
            <div
              className="h-full rounded-full bg-white transition-[width] duration-700"
              style={{ width: `${Math.min(100, Math.max(used > 0 ? 1.5 : 0, used * 100))}%` }}
            />
          </div>
          <p className="text-sm text-white/75 tabular-nums">
            {data ? `${num(data.credits_remaining)} credits left to fund` : ""}
          </p>
        </div>
      </GlassPanel>

      {error && (
        <Surface className="border-danger bg-danger-bg">
          <p className="font-semibold text-danger">Could not load your dashboard.</p>
          <p className="text-sm text-ink">{error}</p>
        </Surface>
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            <Stat
              icon="coins"
              label="Credits funded"
              value={num(data.credits_funded)}
              sub={`${num(data.credits_redeemed)} already spent on tools`}
            />
            <Stat
              icon="clock"
              label="Hours of company"
              value={num(data.hours_of_company)}
              sub={`${num(data.sessions_confirmed)} confirmed sessions`}
            />
            <Stat
              icon="users"
              label="Seniors reached"
              value={num(data.seniors_reached)}
              sub={`${num(data.volunteers_supported)} volunteers supported`}
            />
            <Stat
              icon="gift"
              label="Rewards redeemed"
              value={num(data.rewards_redeemed)}
              sub="Laptops, data and courses"
            />
          </div>

          {data.weekly && data.weekly.length > 0 && (
            <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
              <Surface className="flex flex-col gap-3 p-5 md:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-xl">Hours of company per week</h2>
                  <span className="text-sm text-ink-muted">Last 10 weeks</span>
                </div>
                <WeeklyBars points={data.weekly} metric="hours" />
              </Surface>
              <Surface className="flex flex-col gap-4 p-5 md:p-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-xl">What volunteers did</h2>
                  <span className="text-sm text-ink-muted">Hours</span>
                </div>
                <BarList
                  unit=" h"
                  rows={(data.by_category ?? []).slice(0, 6).map((c) => ({
                    key: c.category,
                    label: c.label,
                    value: c.hours,
                    cat: c.category,
                  }))}
                />
              </Surface>
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
            <Surface id="rewards" className="flex flex-col gap-4 p-5 md:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl">Rewards redeemed</h2>
                <span className="text-sm text-ink-muted tabular-nums">
                  {num(data.rewards_redeemed)} total
                </span>
              </div>
              {data.rewards_by_type.length === 0 ? (
                <p className="text-ink-muted">No rewards redeemed yet.</p>
              ) : (
                <ul className="flex flex-col gap-4">
                  {data.rewards_by_type.map((r) => (
                    <li key={r.reward_id} className="flex items-center gap-4">
                      <span
                        data-cat={REWARD_CAT[r.icon] ?? "chat"}
                        className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-cat-bg text-cat-fg"
                      >
                        <RewardIcon icon={r.icon} size={22} />
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-3">
                          <span className="truncate font-semibold text-heading">{r.name}</span>
                          <span className="shrink-0 font-display text-lg font-semibold text-heading tabular-nums">
                            {r.count}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-brand-50">
                          <div
                            className="h-full rounded-full bg-brand transition-[width] duration-700"
                            style={{ width: `${(r.count / maxCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {top && (
                <p className="mt-auto flex items-center gap-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm text-heading">
                  <LineIcon name="trendingUp" className="size-4 text-brand" />
                  Most popular: <span className="font-semibold">{top.name}</span>
                </p>
              )}
            </Surface>

            <Surface className="flex flex-col gap-2 p-5 md:p-6">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-xl">Recent impact</h2>
                <span className="text-sm text-ink-muted">Confirmed by care homes</span>
              </div>
              <Feed rows={data.recent ?? []} />
            </Surface>
          </div>
        </>
      )}

      {!data && !error && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-[20px] bg-white/70" />
          ))}
        </div>
      )}
    </div>
  );
}
