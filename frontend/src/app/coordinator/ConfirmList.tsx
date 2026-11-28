"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassPanel, GlassPill, Surface } from "@/components/glass";
import { api, type Approval, type ConfirmResult, type SessionRow } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { ApprovalCard } from "./ApprovalCard";
import { Avatar, SeniorAvatar } from "./Avatar";
import { REFRESH_EVENT } from "./CoordinatorShell";
import { SECTION } from "./fields";
import { UiIcon } from "./icons";
import { formatWhen, zoneFor } from "./time";

const POLL_MS = 5000;

const VERB: Record<SessionRow["type"], string> = {
  call: "called",
  visit: "visited",
  event: "helped at an event with",
};
const TYPE_CAT: Record<SessionRow["type"], string> = {
  call: "chat",
  visit: "visit",
  event: "event",
};
const TYPE_LABEL: Record<SessionRow["type"], string> = {
  call: "Video call",
  visit: "Visit",
  event: "Event",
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
  if (d.toDateString() === new Date().toDateString()) return "Today";
  return d.toLocaleDateString("en-GB", { weekday: "long" });
}

function resultText(s: SessionRow, r: ConfirmResult) {
  if (r.session.rating === "down") return `Noted. No credits sent for ${s.senior_first_name}.`;
  if (r.credits_awarded === 0) return `${s.volunteer_name} hit the weekly limit. No credits sent.`;
  const bonus = r.bonus_awarded ? ", including a 4-week bonus" : "";
  const capped = r.capped ? " (weekly limit reached)" : "";
  return `${r.credits_awarded} credits sent to ${s.volunteer_name}${bonus}${capped}.`;
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function todo(approvals: Approval[], sessions: SessionRow[]) {
  const parts: string[] = [];
  if (approvals.length) {
    const visits = approvals.every((a) => a.task.mode === "in_person");
    parts.push(
      `${plural(approvals.length, visits ? "visit" : "task", visits ? "visits" : "tasks")} to approve`,
    );
  }
  if (sessions.length) {
    const calls = sessions.every((s) => s.type === "call");
    parts.push(
      `${plural(sessions.length, calls ? "call" : "session", calls ? "calls" : "sessions")} to confirm`,
    );
  }
  return parts.length ? parts.join(", ") : "All caught up. Nothing is waiting for you.";
}

type Note = { text: string; up: boolean };

export function ConfirmList() {
  const me = useIdentity();
  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [approvals, setApprovals] = useState<Approval[] | null>(null);
  const [org, setOrg] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<Note | null>(null);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  // clock read after mount: prerender can't use the current time
  const [hello, setHello] = useState("Hello");
  useEffect(() => setHello(greeting()), []);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "coordinator") return;
    let live = true;
    api
      .coordinator(meId)
      .then((c) => live && setOrg(c.organisation))
      .catch(() => {});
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
      // approvals fail quietly so confirming still works without that endpoint
      api
        .approvals(meId)
        .then((rows) => live && setApprovals(rows))
        .catch(() => live && setApprovals((cur) => cur ?? []));
    };
    load();
    const t = setInterval(load, POLL_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      live = false;
      clearInterval(t);
      document.removeEventListener("visibilitychange", load);
    };
  }, [meId, me?.role]);

  async function run(key: string, action: () => Promise<Note>) {
    setBusyId(key);
    setError(null);
    try {
      setNote(await action());
      setDoneIds((cur) => new Set(cur).add(key));
      window.dispatchEvent(new Event(REFRESH_EVENT));
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusyId(null);
    }
  }

  const confirm = (s: SessionRow, rating: "up" | "down") =>
    run(`s${s.id}`, async () => {
      const r = await api.confirmSession(s.id, rating, meId);
      return { text: resultText(s, r), up: rating === "up" };
    });

  const decide = (a: Approval, ok: boolean) =>
    run(`a${a.id}`, async () => {
      const who = a.volunteer.name;
      const senior = a.task.senior_first_name ?? "the senior";
      if (ok) {
        await api.approve(a.id, meId);
        const when = formatWhen(a.task.starts_at, zoneFor(a.task.senior_country));
        return {
          text: `Approved. ${who} will help ${senior}${when ? ` on ${when}` : ""}.`,
          up: true,
        };
      }
      await api.reject(a.id, meId);
      return { text: `Not this time. The task for ${senior} is open again.`, up: false };
    });

  const pendingApprovals = (approvals ?? []).filter((a) => !doneIds.has(`a${a.id}`));
  const pending = (sessions ?? []).filter((s) => !doneIds.has(`s${s.id}`));
  const busy = busyId !== null;
  const firstName = me?.name.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel variant="brand" className="flex flex-col gap-5 p-6">
        <span aria-hidden className="deco-plus top-6 right-28" />
        <span aria-hidden className="deco-plus right-8 bottom-10 size-2.5!" />
        <div className="flex items-center gap-3">
          {me && <Avatar id={me.id} name={me.name} size="lg" ring />}
          <div className="min-w-0">
            {org && <p className="truncate text-sm font-medium text-white/80">{org}</p>}
            <h1 className="text-2xl leading-tight text-white! md:text-3xl">
              {hello}
              {firstName && `, ${firstName}`}.
            </h1>
          </div>
        </div>
        <p className="text-lg font-medium text-pretty">
          {sessions ? todo(pendingApprovals, pending) : "Checking what needs you..."}
        </p>
        <div className="flex gap-3">
          <div className="flex-1 rounded-glass bg-white/12 px-4 py-3">
            <p className="font-display text-3xl font-semibold tabular-nums">
              {pendingApprovals.length}
            </p>
            <p className="text-sm text-white/80">to approve</p>
          </div>
          <div className="flex-1 rounded-glass bg-white/12 px-4 py-3">
            <p className="font-display text-3xl font-semibold tabular-nums">{pending.length}</p>
            <p className="text-sm text-white/80">to confirm</p>
          </div>
        </div>
      </GlassPanel>

      {note && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-glass px-4 py-3 font-semibold ${
            note.up ? "bg-success-bg text-success" : "bg-subtle text-heading"
          }`}
        >
          <UiIcon name={note.up ? "checkCircle" : "heart"} className="mt-0.5 size-5 shrink-0" />
          {note.text}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-glass bg-danger-bg px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {(pendingApprovals.length > 0 || approvals) && (
          <section
            className={`flex-col gap-3 ${pendingApprovals.length > 0 ? "flex" : "hidden lg:flex"}`}
            aria-labelledby="approvals-h"
          >
            <div className="flex items-baseline justify-between gap-3 px-1">
              <h2 id="approvals-h" className={SECTION}>
                Waiting for your OK
              </h2>
              {pendingApprovals.length > 0 && (
                <GlassPill className="tabular-nums">{pendingApprovals.length}</GlassPill>
              )}
            </div>
            {pendingApprovals.length === 0 && (
              <Surface className="flex flex-col items-center gap-3 px-6 py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand">
                  <UiIcon name="shield" className="size-6" />
                </span>
                <p className="font-display text-lg font-semibold text-heading">No one waiting</p>
                <p className="text-sm text-ink-muted">
                  When a volunteer asks to help in person, you say yes or no here.
                </p>
              </Surface>
            )}
            <ul className="flex flex-col gap-4">
              {pendingApprovals.map((a, i) => (
                <li key={a.id}>
                  <ApprovalCard
                    approval={a}
                    primary={i === 0}
                    busy={busy}
                    onApprove={() => decide(a, true)}
                    onReject={() => decide(a, false)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="flex flex-col gap-3" aria-labelledby="sessions-h">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 id="sessions-h" className={SECTION}>
              Did it happen?
            </h2>
            {pending.length > 0 && <GlassPill className="tabular-nums">{pending.length}</GlassPill>}
          </div>

          {loadError && (
            <Surface>
              <p className="font-semibold text-heading">Could not load sessions.</p>
              <p className="text-sm text-ink-muted">{loadError}</p>
            </Surface>
          )}

          {!sessions && !loadError && <p className="px-1 text-sm text-ink-muted">Loading...</p>}

          {sessions && pending.length === 0 && (
            <Surface className="flex flex-col items-center gap-3 px-6 py-8 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand">
                <UiIcon name="thumbUp" className="size-6" />
              </span>
              <p className="font-display text-lg font-semibold text-heading">Nothing to confirm</p>
              <p className="text-sm text-ink-muted">
                When a volunteer finishes a call or visit with one of your seniors, it shows up
                here.
              </p>
              <GlassButton href="/coordinator/requests">Post a task</GlassButton>
            </Surface>
          )}

          <ul className="flex flex-col gap-4">
            {pending.map((s, i) => (
              <li key={s.id}>
                <Surface className="flex flex-col gap-4 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex shrink-0 -space-x-3">
                      <Avatar id={s.volunteer_id} name={s.volunteer_name} ring />
                      <SeniorAvatar id={s.senior_id} name={s.senior_first_name} ring />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-lg leading-snug font-semibold text-heading">
                        {s.status === "live"
                          ? `${s.volunteer_name} is with ${s.senior_first_name} right now`
                          : `${s.volunteer_name} ${VERB[s.type]} ${s.senior_first_name}`}
                      </p>
                      <p className="text-sm text-ink-muted">{day(s.started_at)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      data-cat={TYPE_CAT[s.type]}
                      className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-cat-bg px-3 text-xs font-semibold text-cat-fg"
                    >
                      <UiIcon name={s.type === "call" ? "video" : "mapPin"} className="size-3.5" />
                      {TYPE_LABEL[s.type]}
                    </span>
                    <GlassPill className="tabular-nums">
                      <UiIcon name="clock" className="size-3.5" />
                      {s.status === "live" ? "Live now" : `${minutes(s)} min`}
                    </GlassPill>
                  </div>
                  {s.status === "live" && (
                    <p className="text-sm text-ink-muted">
                      You can confirm once you know it happened.
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-2">
                    <GlassButton block disabled={busy} onClick={() => confirm(s, "down")}>
                      <UiIcon name="thumbUp" className="size-5 rotate-180" />
                      Didn&apos;t happen
                    </GlassButton>
                    <GlassButton
                      variant={i === 0 && pendingApprovals.length === 0 ? "prominent" : "glass"}
                      block
                      disabled={busy}
                      onClick={() => confirm(s, "up")}
                    >
                      <UiIcon name="thumbUp" className="size-5" />
                      It happened
                    </GlassButton>
                  </div>
                </Surface>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
