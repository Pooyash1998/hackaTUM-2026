"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, GlassSheet, Surface } from "@/components/glass";
import { api, type Reward } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "../format";
import { RewardIcon } from "./RewardIcon";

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
  }

  return (
    <>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Reward shop</h1>
        <p className="text-ink-muted">Learning tools paid for by our sponsors.</p>
      </header>

      <GlassPanel className="flex items-center justify-between gap-3 px-5">
        <span className="font-medium">You have</span>
        <span className="text-2xl font-bold tabular-nums">
          {balance === null ? "..." : `${balance} credits`}
        </span>
      </GlassPanel>

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load the shop.</p>
          <p className="text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!rewards && !loadError && <p className="px-1 text-ink-muted">Loading...</p>}

      <ul className="flex flex-col gap-3">
        {rewards?.map((r) => {
          const missing = Math.max(0, r.credit_price - (balance ?? 0));
          const soldOut = r.stock <= 0;
          return (
            <li key={r.id}>
              <Surface className="flex flex-col gap-3">
                <div className="flex items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface-border)]">
                    <RewardIcon icon={r.icon} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="text-lg font-semibold">{r.name}</p>
                    <p className="text-ink-muted">{r.description}</p>
                    <p className="text-sm text-ink-muted">
                      {r.region === "Any" ? "Available everywhere" : `Available in ${r.region}`}
                    </p>
                  </div>
                  <p className="shrink-0 text-right text-lg font-bold tabular-nums">
                    {r.credit_price}
                    <span className="block text-xs font-medium text-ink-muted">credits</span>
                  </p>
                </div>
                {soldOut ? (
                  <GlassButton block disabled>
                    Out of stock
                  </GlassButton>
                ) : missing > 0 ? (
                  <GlassButton block disabled>
                    {missing} more credits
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
        onClose={() => setPicked(null)}
        title={done ? "All done" : picked ? `Get a ${picked.name.toLowerCase()}` : "Redeem"}
      >
        {picked && done && (
          <>
            <p className="text-lg">
              Your {picked.name.toLowerCase()} is on its way. We will be in touch about delivery.
            </p>
            {balance !== null && <p className="text-ink-muted">You have {balance} credits left.</p>}
            <GlassButton size="lg" block onClick={() => setPicked(null)}>
              Done
            </GlassButton>
          </>
        )}
        {picked && !done && (
          <>
            <p className="text-lg">{picked.description}</p>
            <p className="text-ink-muted">
              This uses {picked.credit_price} of your {balance ?? 0} credits.
            </p>
            {error && <p className="font-medium">{error}</p>}
            <GlassButton variant="prominent" size="lg" block disabled={busy} onClick={redeem}>
              {busy ? "Redeeming..." : `Redeem for ${picked.credit_price} credits`}
            </GlassButton>
          </>
        )}
      </GlassSheet>
    </>
  );
}
