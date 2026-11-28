"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, Surface } from "@/components/glass";
import { api, type ConfirmResult, type SessionRow } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";

const POLL_MS = 5000;

const VERB: Record<SessionRow["type"], string> = {
  call: "called",
  visit: "visited",
  event: "helped at an event with",
};

function minutes(s: SessionRow) {
  const sec =
    s.duration_seconds ??
    ((s.ended_at ? Date.parse(s.ended_at) : Date.now()) - Date.parse(s.started_at)) / 1000;
  return Math.max(1, Math.round(sec / 60));
}

function day(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  if (d.toDateString() === new Date().toDateString()) return "today";
  return d.toLocaleDateString("en-GB", { weekday: "long" });
}

// "Amani called Grace, 12 min, Thursday"
function summary(s: SessionRow) {
  if (s.status === "live") return `${s.volunteer_name} is with ${s.senior_first_name} right now`;
  const parts = [`${s.volunteer_name} ${VERB[s.type]} ${s.senior_first_name}`, `${minutes(s)} min`];
  const d = day(s.started_at);
  if (d) parts.push(d);
  return parts.join(", ");
}

function resultText(s: SessionRow, r: ConfirmResult) {
  if (r.session.rating === "down") return `Noted. No credits sent for ${s.senior_first_name}.`;
  if (r.credits_awarded === 0) return `${s.volunteer_name} hit the weekly limit. No credits sent.`;
  const bonus = r.bonus_awarded ? ", including a 4-week bonus" : "";
  const capped = r.capped ? " (weekly limit reached)" : "";
  return `${r.credits_awarded} credits sent to ${s.volunteer_name}${bonus}${capped}.`;
}

function Thumb({ down = false }: { down?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={down ? "rotate-180" : undefined}
    >
      <path d="M7 10v11" />
      <path d="M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 7A2 2 0 0 1 18.4 21H7V10l4-8a3 3 0 0 1 4 3.9z" />
    </svg>
  );
}

export function ConfirmList() {
  const me = useIdentity();
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: number; text: string; up: boolean }[]>([]);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "coordinator") return;
    let live = true;
    const load = () => {
      if (document.hidden) return;
      api
        .pendingSessions(meId)
        .then((rows) => {
          if (!live) return;
          setSessions(rows);
          setLoadError(null);
        })
        .catch((e) => live && setLoadError(plainError(e)));
    };
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      live = false;
      clearInterval(t);
    };
  }, [meId, me?.role]);

  async function confirm(s: SessionRow, rating: "up" | "down") {
    setBusyId(s.id);
    setError(null);
    try {
      const r = await api.confirmSession(s.id, rating, meId);
      setDone((cur) => [{ id: s.id, text: resultText(s, r), up: rating === "up" }, ...cur]);
      setSessions((cur) => cur?.filter((x) => x.id !== s.id) ?? cur);
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusyId(null);
    }
  }

  const doneIds = new Set(done.map((d) => d.id));
  const pending = (sessions ?? []).filter((s) => !doneIds.has(s.id));
  const latest = done[0];

  return (
    <>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Did it happen?</h1>
        <p className="text-ink-muted">Confirm each call or visit so the volunteer gets credits.</p>
      </header>

      {latest && (
        <GlassPanel role="status" className="py-5 text-center">
          <p
            className={
              latest.up
                ? "text-xl font-semibold text-green-800 dark:text-green-300"
                : "text-xl font-semibold"
            }
          >
            {latest.text}
          </p>
        </GlassPanel>
      )}

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load sessions.</p>
          <p className="text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!sessions && !loadError && <p className="px-1 text-ink-muted">Loading...</p>}

      {sessions && pending.length === 0 && (
        <Surface className="flex flex-col gap-1 py-8 text-center">
          <p className="text-lg font-semibold">Nothing to confirm</p>
          <p className="text-ink-muted">
            When a volunteer finishes a call with one of your seniors, it shows up here.
          </p>
        </Surface>
      )}

      {error && <p className="px-1 text-ink-muted">{error}</p>}

      <ul className="flex flex-col gap-3">
        {pending.map((s, i) => (
          <li key={s.id}>
            <Surface className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <p className="text-xl font-semibold">{summary(s)}</p>
                {s.status === "live" && (
                  <p className="text-ink-muted">You can confirm once you know it happened.</p>
                )}
              </div>
              <div className="flex flex-col gap-2">
                <GlassButton
                  variant={i === 0 ? "success" : "glass"}
                  size="lg"
                  block
                  disabled={busyId !== null}
                  onClick={() => confirm(s, "up")}
                >
                  <Thumb />
                  It happened
                </GlassButton>
                <GlassButton
                  size="lg"
                  block
                  disabled={busyId !== null}
                  onClick={() => confirm(s, "down")}
                >
                  <Thumb down />
                  Didn&apos;t happen
                </GlassButton>
              </div>
            </Surface>
          </li>
        ))}
      </ul>
    </>
  );
}
