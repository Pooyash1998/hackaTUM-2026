"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GlassButton, GlassSheet, Surface } from "@/components/glass";
import { api, type MatchOffer } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { formatWindow, plainError } from "./format";
import { Tag } from "./Tag";

const TYPE_LABEL: Record<MatchOffer["request_type"], string> = {
  call: "Video call",
  visit: "Visit",
  event: "Event",
};

function place(m: MatchOffer) {
  return [m.senior_city, m.senior_country].filter(Boolean).join(", ");
}

function headline(m: MatchOffer) {
  return [m.senior_first_name, m.senior_age, place(m)].filter(Boolean).join(", ");
}

export function Inbox() {
  const me = useIdentity();
  const router = useRouter();
  const [matches, setMatches] = useState<MatchOffer[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    setLoadError(null);
    api
      .matches(meId)
      .then((rows) => live && setMatches(rows))
      .catch((e) => live && setLoadError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId]);

  const visible = (matches ?? []).filter((m) => m.status === "offered" || m.status === "accepted");
  const open = visible.find((m) => m.id === openId) ?? null;
  const canCall = (m: MatchOffer) => m.status === "accepted" && m.session_status !== "ended";
  const firstCallId = visible.find(canCall)?.id;

  function replace(updated: MatchOffer) {
    setMatches((cur) => cur?.map((m) => (m.id === updated.id ? { ...m, ...updated } : m)) ?? cur);
  }

  function close() {
    setOpenId(null);
    setError(null);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusy(false);
    }
  }

  const accept = (m: MatchOffer) => run(async () => replace(await api.accept(m.id)));

  const decline = (m: MatchOffer) =>
    run(async () => {
      await api.decline(m.id);
      setMatches((cur) => cur?.filter((x) => x.id !== m.id) ?? cur);
      close();
    });

  const startCall = (m: MatchOffer) =>
    run(async () => {
      const session = await api.startSession(m.id);
      close();
      router.push(`/volunteer/call/${session.id}`);
    });

  return (
    <>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Your matches</h1>
        <p className="text-ink-muted">Seniors who would love to talk with you.</p>
      </header>

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load your matches.</p>
          <p className="text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!matches && !loadError && <p className="px-1 text-ink-muted">Loading...</p>}

      {matches && visible.length === 0 && (
        <Surface className="flex flex-col gap-1 py-8 text-center">
          <p className="text-lg font-semibold">No new matches right now</p>
          <p className="text-ink-muted">
            When a senior who shares your language asks for company, they will show up here.
          </p>
        </Surface>
      )}

      <ul className="flex flex-col gap-3">
        {visible.map((m) => (
          <li key={m.id}>
            <Surface className="flex flex-col p-0!">
              <button
                type="button"
                onClick={() => setOpenId(m.id)}
                className="flex w-full flex-col gap-2 rounded-[var(--glass-radius)] p-4 text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xl font-semibold">{headline(m)}</p>
                  {m.status === "accepted" && (
                    <span className="shrink-0 text-sm font-semibold text-green-700 dark:text-green-400">
                      Accepted
                    </span>
                  )}
                </div>
                <p className="text-lg font-medium">{m.reason}</p>
                <p className="text-ink-muted">
                  {TYPE_LABEL[m.request_type]}, {formatWindow(m.time_window)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {m.senior_languages.map((l) => (
                    <Tag key={l}>{l}</Tag>
                  ))}
                </div>
              </button>
              {m.session_status === "ended" && (
                <p className="px-4 pb-4 text-ink-muted">
                  Call done. Waiting for the coordinator to confirm.
                </p>
              )}
              {canCall(m) && (
                <div className="px-4 pb-4">
                  <GlassButton
                    variant={m.id === firstCallId ? "prominent" : "glass"}
                    size="lg"
                    block
                    disabled={busy}
                    onClick={() => startCall(m)}
                  >
                    Start call
                  </GlassButton>
                </div>
              )}
            </Surface>
          </li>
        ))}
      </ul>

      {error && !open && <p className="px-1 text-ink-muted">{error}</p>}

      <GlassSheet
        open={open !== null}
        onClose={close}
        title={open ? `Meet ${open.senior_first_name}` : "Match"}
      >
        {open && (
          <>
            <div className="flex flex-col gap-1">
              <p className="text-lg font-semibold">{headline(open)}</p>
              <p className="text-lg">{open.reason}</p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              <dt className="text-ink-muted">Type</dt>
              <dd>{TYPE_LABEL[open.request_type]}</dd>
              <dt className="text-ink-muted">When</dt>
              <dd>{formatWindow(open.time_window)}</dd>
              <dt className="text-ink-muted">Speaks</dt>
              <dd className="flex flex-wrap gap-2">
                {open.senior_languages.map((l) => (
                  <Tag key={l}>{l}</Tag>
                ))}
              </dd>
              {open.senior_interests.length > 0 && (
                <>
                  <dt className="text-ink-muted">Likes</dt>
                  <dd>{open.senior_interests.join(", ")}</dd>
                </>
              )}
            </dl>
            {open.note && (
              <p className="rounded-2xl bg-[var(--surface-border)] p-3">
                <span className="font-semibold">From the coordinator: </span>
                {open.note}
              </p>
            )}
            {error && <p className="text-ink-muted">{error}</p>}
            {open.status === "offered" ? (
              <div className="flex flex-col gap-2">
                <GlassButton
                  variant="prominent"
                  size="lg"
                  block
                  disabled={busy}
                  onClick={() => accept(open)}
                >
                  Accept
                </GlassButton>
                <GlassButton block disabled={busy} onClick={() => decline(open)}>
                  Not now
                </GlassButton>
              </div>
            ) : open.session_status === "ended" ? (
              <p className="text-ink-muted">Call done. Waiting for the coordinator to confirm.</p>
            ) : (
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-green-700 dark:text-green-400">
                  You are matched with {open.senior_first_name}.
                </p>
                <GlassButton
                  variant="prominent"
                  size="lg"
                  block
                  disabled={busy}
                  onClick={() => startCall(open)}
                >
                  Start call
                </GlassButton>
              </div>
            )}
          </>
        )}
      </GlassSheet>
    </>
  );
}
