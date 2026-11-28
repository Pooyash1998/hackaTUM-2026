"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, GlassSheet, Surface } from "@/components/glass";
import { LineIcon } from "@/components/LineIcon";
import { api, type Reward } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "../format";
import { REWARD_CAT, RewardIcon } from "./RewardIcon";

function Tile({ r, size = "lg" }: { r: Reward; size?: "lg" | "sm" }) {
  return (
    <div
      data-cat={REWARD_CAT[r.icon] ?? "chat"}
      className={
        size === "lg"
          ? "relative flex h-32 items-center justify-center overflow-hidden rounded-2xl bg-cat-bg text-cat-fg"
          : "flex size-16 shrink-0 items-center justify-center rounded-2xl bg-cat-bg text-cat-fg"
      }
    >
      {size === "lg" && (
        <>
          <span className="absolute -top-6 -right-6 size-24 rounded-full border-2 border-current opacity-15" />
          <span className="deco-plus top-4 left-5 scale-75" />
        </>
      )}
      <RewardIcon icon={r.icon} size={size === "lg" ? 52 : 30} />
    </div>
  );
}

export function Shop() {
  const me = useIdentity();
  const [rewards, setRewards] = useState<Reward[] | null>(null);
  const [balance, setBalance] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [picked, setPicked] = useState<Reward | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    setLoadError(null);
    Promise.all([api.rewards(), api.wallet(meId)])
      .then(([r, w]) => {
        if (!live) return;
        setRewards(r);
        setBalance(w.balance);
      })
      .catch((e) => live && setLoadError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId]);

  function openSheet(r: Reward) {
    setPicked(r);
    setDone(false);
    setError(null);
  }

  async function redeem() {
    if (!picked || meId === undefined) return;
    setBusy(true);
    setError(null);
    try {
      await api.redeem(meId, picked.id);
      setDone(true);
    } catch (e) {
      setError(plainError(e));
      return;
    } finally {
      setBusy(false);
    }
    api
      .wallet(meId)
      .then((w) => setBalance(w.balance))
      .catch(() => {});
    api
      .rewards()
      .then(setRewards)
      .catch(() => {});
  }

  const affordable = rewards?.filter((r) => r.stock > 0 && r.credit_price <= (balance ?? 0)).length;

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel
        variant="lavender"
        className="flex flex-col gap-5 px-6 py-7 md:flex-row md:items-center md:justify-between md:px-10"
      >
        <span className="deco-plus top-6 right-1/3 text-brand" />
        <div className="relative z-10 flex flex-col gap-2">
          <h1 className="text-4xl tracking-tight md:text-5xl">Reward shop</h1>
          <p className="max-w-md text-ink-muted">
            Learning tools paid for by our sponsors. Your time with seniors buys them.
          </p>
        </div>
        <div className="relative z-10 flex items-center gap-4 self-start rounded-[20px] bg-white p-4 pr-6 shadow-[var(--shadow-card)] md:self-auto">
          <span className="flex size-12 items-center justify-center rounded-full bg-brand text-white">
            <LineIcon name="coins" className="size-6" />
          </span>
          <div className="flex flex-col">
            <span className="text-sm text-ink-muted">You have</span>
            <span className="font-display text-3xl leading-tight font-semibold text-heading tabular-nums">
              {balance === null ? "..." : balance}
              <span className="text-base font-medium text-ink-muted"> credits</span>
            </span>
            {affordable !== undefined && (
              <span className="text-xs font-semibold text-brand">
                {affordable === 0
                  ? "Keep going, your first reward is close"
                  : `Enough for ${affordable} ${affordable === 1 ? "reward" : "rewards"}`}
              </span>
            )}
          </div>
        </div>
      </GlassPanel>

      {loadError && (
        <Surface className="bg-danger-bg">
          <p className="font-semibold text-danger">Could not load the shop.</p>
          <p className="text-sm">{loadError}</p>
        </Surface>
      )}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {!rewards &&
          !loadError &&
          [0, 1, 2, 3].map((i) => (
            <li key={i} className="h-80 animate-pulse rounded-[20px] bg-white/70" />
          ))}
        {rewards?.map((r) => {
          const have = balance ?? 0;
          const missing = Math.max(0, r.credit_price - have);
          const soldOut = r.stock <= 0;
          return (
            <li key={r.id}>
              <Surface className="flex h-full flex-col gap-4 p-4">
                <Tile r={r} />
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg leading-tight">{r.name}</h2>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand py-1 pr-3 pl-2 text-sm font-semibold text-white tabular-nums">
                    <LineIcon name="coins" className="size-4" />
                    {r.credit_price}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-1">
                  <p className="text-sm text-ink-muted">{r.description}</p>
                  <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                    <LineIcon name="globe" className="size-3.5" />
                    {r.region === "Any" ? "Available everywhere" : `Available in ${r.region}`}
                    {r.stock > 0 && r.stock < 20 && (
                      <span className="font-semibold text-danger">· Only {r.stock} left</span>
                    )}
                  </p>
                </div>
                {!soldOut && missing > 0 && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-heading">{missing} more credits</span>
                      <span className="text-ink-muted tabular-nums">
                        {have} / {r.credit_price}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-50">
                      <div
                        className="h-full rounded-full bg-brand-200"
                        style={{ width: `${Math.min(100, (have / r.credit_price) * 100)}%` }}
                      />
                    </div>
                  </div>
                )}
                {soldOut ? (
                  <GlassButton block disabled>
                    Out of stock
                  </GlassButton>
                ) : missing > 0 ? (
                  <GlassButton block disabled>
                    Keep going
                  </GlassButton>
                ) : (
                  <GlassButton block onClick={() => openSheet(r)}>
                    Redeem
                  </GlassButton>
                )}
              </Surface>
            </li>
          );
        })}
      </ul>

      <GlassSheet
        open={picked !== null}
        onClose={() => !busy && setPicked(null)}
        title={done ? "It's yours" : "Confirm reward"}
      >
        {picked && done && (
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-success-bg text-success">
              <LineIcon name="check" className="size-8" strokeWidth={2} />
            </span>
            <p className="font-display text-2xl font-semibold text-heading">{picked.name}</p>
            <p className="max-w-sm text-ink-muted">
              It&apos;s on its way. We&apos;ll be in touch about delivery.
              {balance !== null && ` You have ${balance} credits left.`}
            </p>
            <GlassButton variant="prominent" size="lg" block onClick={() => setPicked(null)}>
              Done
            </GlassButton>
          </div>
        )}
        {picked && !done && (
          <>
            <div className="flex items-center gap-4">
              <Tile r={picked} size="sm" />
              <div className="flex min-w-0 flex-col">
                <p className="font-display text-xl font-semibold text-heading">{picked.name}</p>
                <p className="text-sm text-ink-muted">{picked.description}</p>
              </div>
            </div>
            <dl className="flex flex-col divide-y divide-line rounded-2xl bg-canvas px-4 text-sm">
              <div className="flex justify-between py-3">
                <dt className="text-ink-muted">Price</dt>
                <dd className="font-semibold text-heading tabular-nums">
                  {picked.credit_price} credits
                </dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-ink-muted">Your balance</dt>
                <dd className="font-semibold text-heading tabular-nums">{balance ?? 0} credits</dd>
              </div>
              <div className="flex justify-between py-3">
                <dt className="text-ink-muted">After redeeming</dt>
                <dd className="font-semibold text-heading tabular-nums">
                  {(balance ?? 0) - picked.credit_price} credits
                </dd>
              </div>
            </dl>
            {error && (
              <p role="alert" className="rounded-2xl bg-danger-bg px-4 py-3 text-sm text-danger">
                {error}
              </p>
            )}
            <GlassButton variant="prominent" size="lg" block disabled={busy} onClick={redeem}>
              {busy ? "Redeeming..." : `Redeem for ${picked.credit_price} credits`}
            </GlassButton>
          </>
        )}
      </GlassSheet>
    </div>
  );
}
