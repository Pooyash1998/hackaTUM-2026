"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, Surface } from "@/components/glass";
import { api, type LedgerRow, type Wallet } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { formatDate, plainError, sentence } from "../format";

const KIND_LABEL: Record<LedgerRow["kind"], string> = {
  earn: "Earned",
  bonus: "Bonus",
  redeem: "Redeemed",
};

export function WalletView() {
  const me = useIdentity();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [error, setError] = useState<string | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    setError(null);
    api
      .wallet(meId)
      .then((w) => live && setWallet(w))
      .catch((e) => live && setError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId]);

  const cap = wallet?.weekly_cap;
  const week = wallet?.earned_this_week;
  const hasWeek = typeof cap === "number" && cap > 0 && typeof week === "number";

  return (
    <>
      <GlassPanel className="flex flex-col items-center gap-1 py-8 text-center">
        <p className="text-sm font-semibold tracking-wide uppercase">Your credits</p>
        <p className="text-6xl font-bold tracking-tight tabular-nums">
          {wallet ? wallet.balance : "..."}
        </p>
        {hasWeek && (
          <div className="mt-3 flex w-full max-w-xs flex-col gap-1.5">
            <p className="text-sm font-medium">
              This week {week} of {cap} credits
            </p>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={cap}
              aria-valuenow={week}
              aria-label="Credits earned this week"
              className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-border)]"
            >
              <div
                className="h-full rounded-full bg-[var(--glass-tint-success)]"
                style={{ width: `${Math.min(100, (week / cap) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </GlassPanel>

      {error && (
        <Surface>
          <p className="font-semibold">Could not load your wallet.</p>
          <p className="text-ink-muted">{error}</p>
        </Surface>
      )}

      {wallet && wallet.rows.length === 0 && (
        <Surface className="flex flex-col gap-3 py-8 text-center">
          <p className="text-lg font-semibold">No credits yet</p>
          <p className="text-ink-muted">
            Have a call with a senior. Once the coordinator confirms it, your credits show up here.
          </p>
          <GlassButton block href="/volunteer">
            See my matches
          </GlassButton>
        </Surface>
      )}

      {wallet && wallet.rows.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="px-1 text-sm font-semibold tracking-wide text-ink-muted uppercase">
            History
          </h2>
          <Surface className="p-0!">
            <ul className="divide-y divide-[var(--surface-border)]">
              {wallet.rows.map((r) => {
                const plus = r.kind !== "redeem" && r.amount > 0;
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3">
                    <div className="flex min-w-0 flex-col">
                      <span className="font-medium">{sentence(r.reason)}</span>
                      <span className="text-sm text-ink-muted">
                        {[KIND_LABEL[r.kind], formatDate(r.created_at)].filter(Boolean).join(", ")}
                      </span>
                    </div>
                    <span
                      className={
                        plus
                          ? "shrink-0 text-lg font-semibold text-green-700 tabular-nums dark:text-green-400"
                          : "shrink-0 text-lg font-semibold tabular-nums"
                      }
                    >
                      {plus ? `+${r.amount}` : `-${Math.abs(r.amount)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Surface>
        </section>
      )}
    </>
  );
}
