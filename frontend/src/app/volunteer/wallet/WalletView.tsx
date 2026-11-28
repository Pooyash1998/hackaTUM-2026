"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, Surface } from "@/components/glass";
import { cx } from "@/components/glass/cx";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { api, type LedgerRow, type Reward, type Wallet } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { formatDate, plainError, sentence } from "../format";
import { REWARD_CAT, RewardIcon } from "../shop/RewardIcon";

type Row = LedgerRow & { sponsor_name?: string | null };

const KIND: Record<LedgerRow["kind"], { label: string; icon: LineIconName }> = {
  earn: { label: "Earned", icon: "phone" },
  bonus: { label: "Bonus", icon: "sparkles" },
  redeem: { label: "Redeemed", icon: "gift" },
};

// Mirrors backend CONFIG.credits
const RULES: { icon: LineIconName; title: string; text: string }[] = [
  { icon: "phone", title: "10 credits per call", text: "Confirmed by the senior's care home." },
  { icon: "mapPin", title: "30 per visit, 50 per event", text: "Once you are verified." },
  { icon: "sparkles", title: "+40 bonus", text: "For your 4th weekly call with the same senior." },
  { icon: "clock", title: "Up to 100 a week", text: "So nobody turns company into a job." },
];

export function WalletView() {
  const me = useIdentity();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [rewards, setRewards] = useState<Reward[] | null>(null);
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
    api
      .rewards()
      .then((r) => live && setRewards(r))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [meId]);

  const cap = wallet?.weekly_cap ?? 100;
  const week = wallet?.earned_this_week ?? 0;
  const balance = wallet?.balance ?? 0;
  const rows = (wallet?.rows ?? []) as Row[];
  const earnedTotal = rows.filter((r) => r.amount > 0).reduce((s, r) => s + r.amount, 0);
  const sorted = [...(rewards ?? [])].sort((a, b) => a.credit_price - b.credit_price);
  const next = sorted.find((r) => r.credit_price > balance) ?? sorted[sorted.length - 1];

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel
        variant="brand"
        className="grid gap-8 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[1.2fr_1fr] lg:items-center"
      >
        <span className="deco-plus top-8 right-1/3 text-white" />
        <span className="deco-plus top-1/2 right-12 scale-75 text-white" />
        <span className="deco-plus bottom-10 left-1/2 scale-110 text-white" />

        <div className="relative z-10 flex flex-col gap-5">
          <p className="text-sm font-semibold text-white/85">Your balance</p>
          <div className="flex items-center gap-4">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-white text-brand shadow-[var(--shadow-pop)] md:size-20">
              <LineIcon name="coins" className="size-8 md:size-10" />
            </span>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-6xl leading-none font-semibold tracking-tight text-white tabular-nums md:text-7xl">
                {wallet ? balance : "..."}
              </span>
              <span className="text-lg font-semibold text-white/80">credits</span>
            </p>
          </div>
          <div className="flex max-w-sm flex-col gap-2">
            <div className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">This week</span>
              <span className="text-white/80 tabular-nums">
                {week} of {cap}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={cap}
              aria-valuenow={week}
              aria-label="Credits earned this week"
              className="h-2.5 w-full overflow-hidden rounded-full bg-white/20"
            >
              <div
                className="h-full rounded-full bg-white transition-[width] duration-700"
                style={{ width: `${Math.min(100, (week / Math.max(1, cap)) * 100)}%` }}
              />
            </div>
          </div>
          <GlassButton
            size="lg"
            href="/volunteer/shop"
            className="self-start border-white! bg-white! text-brand! hover:bg-brand-50!"
          >
            Spend in the shop
            <LineIcon name="arrowRight" className="size-5" />
          </GlassButton>
        </div>

        {next && (
          <div className="relative z-10 flex flex-col gap-4 rounded-[20px] bg-white p-5 text-ink shadow-[var(--shadow-pop)]">
            <p className="text-sm font-semibold text-ink-muted">
              {balance >= next.credit_price ? "You can afford" : "Next goal"}
            </p>
            <div className="flex items-center gap-4">
              <span
                data-cat={REWARD_CAT[next.icon] ?? "chat"}
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-cat-bg text-cat-fg"
              >
                <RewardIcon icon={next.icon} size={28} />
              </span>
              <div className="flex min-w-0 flex-col">
                <p className="truncate font-display text-xl font-semibold text-heading">
                  {next.name}
                </p>
                <p className="text-sm text-ink-muted tabular-nums">
                  {balance >= next.credit_price
                    ? `${next.credit_price} credits`
                    : `${next.credit_price - balance} more credits to go`}
                </p>
              </div>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-brand-50">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${Math.min(100, (balance / next.credit_price) * 100)}%` }}
              />
            </div>
          </div>
        )}
      </GlassPanel>

      {error && (
        <Surface className="bg-danger-bg">
          <p className="font-semibold text-danger">Could not load your wallet.</p>
          <p className="text-sm">{error}</p>
        </Surface>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <Surface className="flex min-w-0 flex-col p-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-5 pt-5 pb-3 md:px-6">
            <h2 className="text-xl">History</h2>
            {wallet && rows.length > 0 && (
              <span className="text-sm text-ink-muted tabular-nums">
                {earnedTotal} credits earned in total
              </span>
            )}
          </div>

          {!wallet && !error && (
            <div className="flex flex-col gap-3 px-5 pb-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-14 animate-pulse rounded-2xl bg-subtle" />
              ))}
            </div>
          )}

          {wallet && rows.length === 0 && (
            <div className="flex flex-col items-center gap-3 px-6 pt-4 pb-10 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-brand-50 text-brand">
                <LineIcon name="coins" className="size-7" />
              </span>
              <p className="font-display text-lg font-semibold text-heading">No credits yet</p>
              <p className="max-w-xs text-ink-muted">
                Pick a task and have your first call. Once the care home confirms it, your credits
                land here.
              </p>
              <GlassButton href="/volunteer">Find a task</GlassButton>
            </div>
          )}

          {rows.length > 0 && (
            <ul className="flex flex-col divide-y divide-line px-5 pb-2 md:px-6">
              {rows.map((r) => {
                const plus = r.amount > 0;
                const k = KIND[r.kind] ?? KIND.earn;
                return (
                  <li key={r.id} className="flex items-center gap-3.5 py-3.5">
                    <span
                      className={cx(
                        "flex size-11 shrink-0 items-center justify-center rounded-full",
                        r.kind === "redeem" ? "bg-subtle text-ink-muted" : "bg-brand-50 text-brand",
                      )}
                    >
                      <LineIcon name={k.icon} className="size-5" />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-semibold text-heading">
                        {sentence(r.reason)}
                      </span>
                      <span className="truncate text-sm text-ink-muted">
                        {[
                          k.label,
                          formatDate(r.created_at),
                          r.sponsor_name ? `funded by ${r.sponsor_name}` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                    <span
                      className={cx(
                        "shrink-0 font-display text-lg font-semibold tabular-nums",
                        plus ? "text-success" : "text-ink",
                      )}
                    >
                      {plus ? `+${r.amount}` : `-${Math.abs(r.amount)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Surface>

        <Surface className="flex min-w-0 flex-col gap-4 p-5 md:p-6 lg:sticky lg:top-24">
          <h2 className="text-xl">How credits work</h2>
          <ul className="flex flex-col gap-4">
            {RULES.map((r) => (
              <li key={r.title} className="flex gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand">
                  <LineIcon name={r.icon} className="size-5" />
                </span>
                <div className="flex flex-col">
                  <span className="font-semibold text-heading">{r.title}</span>
                  <span className="text-sm text-ink-muted">{r.text}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="rounded-2xl bg-brand-50 px-4 py-3 text-sm text-heading">
            Credits are paid by sponsors like IMC, so every call also funds a learning tool.
          </p>
        </Surface>
      </div>
    </div>
  );
}
