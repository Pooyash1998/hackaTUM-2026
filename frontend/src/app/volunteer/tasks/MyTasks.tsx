"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { GlassButton, GlassPanel, GlassPill, Surface } from "@/components/glass";
import { LineIcon } from "@/components/LineIcon";
import { api, taskApi, type MyTask } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "../format";
import { CategoryTag, TaskIcon } from "../_tasks/CategoryIcon";
import { Face } from "../_tasks/Face";
import { formatDuration, formatPlace, formatTime, relativeDay } from "../_tasks/taskFormat";

type Group = "upcoming" | "approval" | "confirm" | "done" | "rejected";

const GROUPS: { key: Group; title: string }[] = [
  { key: "upcoming", title: "Upcoming" },
  { key: "approval", title: "Waiting for approval" },
  { key: "confirm", title: "Waiting for confirmation" },
  { key: "done", title: "Done" },
  { key: "rejected", title: "Not approved" },
];

function groupOf(m: MyTask): Group | null {
  if (m.status === "pending_approval") return "approval";
  if (m.status === "rejected") return "rejected";
  if (m.status !== "accepted") return null;
  if (m.session_status === "ended") return "confirm";
  if (m.session_status === "confirmed" || m.session_status === "flagged") return "done";
  return "upcoming";
}

const byStart = (a: MyTask, b: MyTask) =>
  Date.parse(a.task.starts_at) - Date.parse(b.task.starts_at);

const earnedOf = (m: MyTask) =>
  m.session_status === "confirmed" ? (m.credits_awarded ?? m.task.credits) : 0;

function Status({ g, m }: { g: Group; m: MyTask }) {
  if (g === "upcoming") return <GlassPill selected>Booked</GlassPill>;
  if (g === "approval" || g === "confirm") return <GlassPill>Waiting</GlassPill>;
  if (g === "done" && m.session_status === "confirmed")
    return (
      <span className="inline-flex min-h-7 items-center gap-1 rounded-full bg-success-bg px-3 text-xs font-semibold text-success">
        <LineIcon name="check" className="size-3.5" />
        Done
      </span>
    );
  return (
    <span className="inline-flex min-h-7 items-center rounded-full bg-subtle px-3 text-xs font-semibold text-ink-muted">
      {g === "done" ? "Not confirmed" : "Not approved"}
    </span>
  );
}

// Date bubble on the timeline rail
function DateDot({ iso }: { iso: string }) {
  const d = new Date(iso);
  const ok = !isNaN(d.getTime());
  return (
    <span className="relative z-1 flex size-12 shrink-0 flex-col items-center justify-center rounded-full border-[1.5px] border-brand-200 bg-(--surface) leading-none">
      <span className="font-display text-base font-semibold text-heading tabular-nums">
        {ok ? d.getDate() : "?"}
      </span>
      <span className="text-[10px] font-semibold tracking-wider text-ink-muted uppercase">
        {ok ? d.toLocaleDateString("en-GB", { month: "short" }) : ""}
      </span>
    </span>
  );
}

function Item({ g, m, children }: { g: Group; m: MyTask; children?: ReactNode }) {
  const t = m.task;
  return (
    <li className="flex gap-3">
      <DateDot iso={t.starts_at} />
      <Surface className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <CategoryTag category={t.category} />
          <Status g={g} m={m} />
        </div>
        <p className="font-display text-lg leading-snug font-semibold text-heading">{t.title}</p>
        <div className="flex flex-col gap-1.5 text-sm">
          <p className="flex items-center gap-2.5">
            <LineIcon name="clock" className="size-4 text-brand" />
            {formatTime(t.starts_at)} · {formatDuration(t.duration_minutes)}
            <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
              {relativeDay(t.starts_at)}
            </span>
          </p>
          <p className="flex items-center gap-2.5">
            <LineIcon name="mapPin" className="size-4 text-brand" />
            {formatPlace(t)}
          </p>
          <p className="flex items-center gap-2.5">
            <Face name={t.senior_first_name} size="sm" />
            with {t.senior_first_name}
            {t.senior_age ? `, ${t.senior_age}` : ""}
          </p>
        </div>
        {children}
      </Surface>
    </li>
  );
}

export function MyTasks() {
  const me = useIdentity();
  const meId = me?.id;
  const router = useRouter();
  const [rows, setRows] = useState<MyTask[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    setError(null);
    taskApi
      .myTasks(meId)
      .then((r) => live && setRows(r))
      .catch((e) => live && setError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId]);

  async function start(m: MyTask) {
    setBusyId(m.id);
    setActionError(null);
    try {
      const id =
        m.session_id && m.session_status === "live"
          ? m.session_id
          : (await api.startSession(m.id)).id;
      router.push(`/volunteer/call/${id}`);
    } catch (e) {
      setActionError({ id: m.id, text: plainError(e) });
    } finally {
      setBusyId(null);
    }
  }

  const grouped = Object.fromEntries(GROUPS.map((g) => [g.key, [] as MyTask[]])) as Record<
    Group,
    MyTask[]
  >;
  for (const m of rows ?? []) {
    const g = groupOf(m);
    if (g) grouped[g].push(m);
  }
  grouped.upcoming.sort(byStart);
  grouped.approval.sort(byStart);
  grouped.done.sort((a, b) => byStart(b, a));
  const firstUpcoming = grouped.upcoming[0]?.id;
  const empty = rows !== null && GROUPS.every((g) => grouped[g.key].length === 0);
  const earned = grouped.done.reduce((s, m) => s + earnedOf(m), 0);
  const waiting = grouped.approval.length + grouped.confirm.length;

  function action(g: Group, m: MyTask) {
    const remote = m.task.mode === "remote";
    if (g === "upcoming") {
      const live = m.session_status === "live";
      const label = live
        ? remote
          ? "Rejoin call"
          : "Back to visit"
        : remote
          ? "Start call"
          : "Check in";
      return (
        <div className="flex flex-col gap-2">
          <GlassButton
            variant={m.id === firstUpcoming ? "prominent" : "glass"}
            size="lg"
            block
            disabled={busyId !== null}
            onClick={() => start(m)}
          >
            {remote ? (
              <TaskIcon name="video" className="size-5" />
            ) : (
              <LineIcon name="mapPin" className="size-5" />
            )}
            {busyId === m.id ? "Opening..." : label}
          </GlassButton>
          {actionError?.id === m.id && (
            <p
              role="alert"
              className="rounded-glass bg-danger-bg p-3 text-sm font-medium text-danger"
            >
              {actionError.text}
            </p>
          )}
        </div>
      );
    }
    if (g === "approval")
      return <p className="text-sm text-ink-muted">The coordinator will confirm you soon.</p>;
    if (g === "confirm")
      return (
        <p className="text-sm text-ink-muted">
          Credits arrive once {m.task.senior_first_name}&apos;s coordinator confirms.
        </p>
      );
    if (g === "done")
      return m.session_status === "confirmed" ? (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-success tabular-nums">
          <LineIcon name="coins" className="size-4" />+{earnedOf(m)} credits earned
        </p>
      ) : null;
    return <p className="text-sm text-ink-muted">Not this time. It is open for others again.</p>;
  }

  return (
    <>
      <GlassPanel variant="lavender" className="flex flex-col gap-4">
        <span aria-hidden className="deco-plus top-5 right-20 text-brand" />
        <h1 className="text-3xl">My tasks</h1>
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Upcoming", grouped.upcoming.length],
            ["Waiting", waiting],
            ["Earned", earned],
          ].map(([label, n]) => (
            <div key={label} className="flex flex-col">
              <span className="font-display text-3xl font-semibold text-heading tabular-nums">
                {rows ? n : "..."}
              </span>
              <span className="text-sm text-ink-muted">{label}</span>
            </div>
          ))}
        </div>
      </GlassPanel>

      {error && (
        <Surface>
          <p className="font-medium">Could not load your tasks.</p>
          <p className="text-sm text-ink-muted">{error}</p>
        </Surface>
      )}

      {!rows && !error && (
        <Surface className="h-40 animate-pulse bg-subtle motion-reduce:animate-none" />
      )}

      {empty && (
        <Surface className="flex flex-col items-center gap-3 py-8 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-brand-50 text-brand">
            <LineIcon name="clipboard" className="size-7" />
          </span>
          <p className="font-display text-lg font-semibold text-heading">Nothing here yet</p>
          <p className="text-sm text-ink-muted">Pick a task on the board and it shows up here.</p>
          <GlassButton variant="prominent" size="lg" block href="/volunteer">
            Find a task
          </GlassButton>
        </Surface>
      )}

      {GROUPS.map(({ key, title }) =>
        grouped[key].length === 0 ? null : (
          <section key={key} className="flex flex-col gap-3">
            <h2 className="px-1 text-xl">
              {title}{" "}
              <span className="text-base font-medium text-ink-muted tabular-nums">
                {grouped[key].length}
              </span>
            </h2>
            <ol className="relative flex flex-col gap-4 before:absolute before:top-6 before:bottom-6 before:left-6 before:w-px before:bg-brand-200">
              {grouped[key].map((m) => (
                <Item key={m.id} g={key} m={m}>
                  {action(key, m)}
                </Item>
              ))}
            </ol>
          </section>
        ),
      )}
    </>
  );
}
