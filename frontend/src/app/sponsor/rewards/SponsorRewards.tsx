"use client";

import { useEffect, useState } from "react";
import { Surface } from "@/components/glass";
import { api, type Reward } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { REWARD_CAT, RewardIcon } from "@/app/volunteer/shop/RewardIcon";

export function SponsorRewards() {
  const me = useIdentity();
  const [rewards, setRewards] = useState<Reward[] | null>(null);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [error, setError] = useState<string | null>(null);

  const meId = me?.role === "sponsor" ? me.id : undefined;
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    Promise.all([api.rewards(), api.dashboard(meId)])
      .then(([r, d]) => {
        if (!live) return;
        setRewards(r);
        setCounts(Object.fromEntries(d.rewards_by_type.map((x) => [x.reward_id, x.count])));
      })
      .catch((e) => live && setError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl tracking-tight">Rewards you fund</h1>
        <p className="max-w-xl text-ink-muted">
          Volunteers spend the credits they earn on these learning tools. Stock and redemptions
          update live.
        </p>
      </header>
      {error && (
        <Surface className="bg-danger-bg">
          <p className="font-semibold text-danger">Could not load rewards.</p>
          <p className="text-sm">{error}</p>
        </Surface>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {(rewards ?? []).map((r) => (
          <li key={r.id}>
            <Surface className="flex h-full flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  data-cat={REWARD_CAT[r.icon] ?? "chat"}
                  className="flex size-14 items-center justify-center rounded-2xl bg-cat-bg text-cat-fg"
                >
                  <RewardIcon icon={r.icon} size={28} />
                </span>
                <span className="rounded-full bg-brand px-3 py-1 text-sm font-semibold text-white tabular-nums">
                  {r.credit_price} credits
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-1">
                <h2 className="text-lg">{r.name}</h2>
                <p className="text-sm text-ink-muted">{r.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                <div className="flex flex-col">
                  <span className="text-ink-muted">Redeemed</span>
                  <span className="font-display text-xl font-semibold text-heading tabular-nums">
                    {counts[r.id] ?? 0}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-ink-muted">In stock</span>
                  <span className="font-display text-xl font-semibold text-heading tabular-nums">
                    {r.stock}
                  </span>
                </div>
              </div>
            </Surface>
          </li>
        ))}
        {!rewards &&
          !error &&
          [0, 1, 2].map((i) => (
            <li key={i} className="h-60 animate-pulse rounded-[20px] bg-white/70" />
          ))}
      </ul>
    </div>
  );
}
