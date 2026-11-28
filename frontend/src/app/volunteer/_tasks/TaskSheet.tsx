"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { GlassButton, GlassSheet } from "@/components/glass";
import { taskApi, type BoardTask, type MyTask } from "@/lib/api";
import { LineIcon } from "@/components/LineIcon";
import { CategoryTag, TaskIcon } from "./CategoryIcon";
import { Face } from "./Face";
import { claimError, formatDuration, formatPlace, formatStart, seniorLine } from "./taskFormat";

type Claimed = { match: MyTask; org: string | null };

type Props = {
  task: BoardTask | null;
  volunteerId: number | undefined;
  safetyNote: string | null;
  onClose: (changed: boolean) => void;
};

export function TaskSheet({ task, volunteerId, safetyNote, onClose }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [claimed, setClaimed] = useState<Claimed | null>(null);
  const [stale, setStale] = useState(false);
  const router = useRouter();

  function close() {
    const changed = claimed !== null || stale;
    setError(null);
    setClaimed(null);
    setStale(false);
    onClose(changed);
  }

  async function claim() {
    if (!task || volunteerId === undefined) return;
    setBusy(true);
    setError(null);
    try {
      const match = await taskApi.claim(task.id, volunteerId);
      const org = match.status === "pending_approval" ? await taskApi.coordinatorOrg(task) : null;
      setClaimed({ match, org });
    } catch (e) {
      setError(claimError(e));
      setStale(true);
    } finally {
      setBusy(false);
    }
  }

  const pending = claimed?.match.status === "pending_approval";

  return (
    <GlassSheet open={task !== null} onClose={close} title={task?.title ?? "Task"}>
      {task && claimed && (
        <div className="flex flex-col items-center gap-4 py-2 text-center" aria-live="polite">
          <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand">
            <LineIcon name={pending ? "clock" : "check"} className="size-8" />
          </span>
          <div className="flex flex-col gap-1">
            <p className="font-display text-2xl font-semibold tracking-tight text-heading">
              {pending ? "Request sent" : "Booked"}
            </p>
            <p className="text-ink-muted">
              {pending
                ? `${claimed.org ?? "The coordinator"} will confirm you soon.`
                : "You can start the call from My tasks."}
            </p>
          </div>
          <GlassButton
            variant="prominent"
            size="lg"
            block
            onClick={() => {
              close();
              router.push("/volunteer/tasks");
            }}
          >
            Go to My tasks
          </GlassButton>
          <GlassButton block onClick={close}>
            Back to tasks
          </GlassButton>
        </div>
      )}

      {task && !claimed && (
        <>
          <div className="flex items-center gap-4">
            <Face name={task.senior_first_name} size="lg" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="font-display text-lg font-semibold text-heading">
                {seniorLine(task)}
                {task.senior_city ? `, ${task.senior_city}` : ""}
              </p>
              <CategoryTag category={task.category} />
            </div>
          </div>

          {task.reason && (
            <p className="flex items-start gap-2 text-sm text-ink-muted">
              <TaskIcon name="sparkle" className="mt-0.5 size-3.5 text-brand" />
              {task.reason}
            </p>
          )}

          <dl className="divide-y divide-line rounded-glass border border-line">
            {[
              { icon: <TaskIcon name="calendar" />, k: "When", v: formatStart(task.starts_at) },
              {
                icon: <LineIcon name="mapPin" className="size-4" />,
                k: "Where",
                v: formatPlace(task),
              },
              {
                icon: <LineIcon name="clock" className="size-4" />,
                k: "Duration",
                v: formatDuration(task.duration_minutes),
              },
              {
                icon: <LineIcon name="coins" className="size-4" />,
                k: "Credits",
                v: `+${task.credits}`,
              },
            ].map(({ icon, k, v }) => (
              <div key={k} className="flex items-center gap-3 px-4 py-3">
                <span className="text-brand">{icon}</span>
                <dt className="text-sm text-ink-muted">{k}</dt>
                <dd className="ml-auto text-right text-sm font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>

          {task.description && <p className="leading-relaxed">{task.description}</p>}

          {safetyNote && (
            <div className="flex items-start gap-3 rounded-glass border border-brand-200 bg-brand-50 p-4">
              <TaskIcon name="shield" className="mt-0.5 size-5 text-brand" />
              <p className="text-sm text-brand-dark">{safetyNote}</p>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-glass bg-danger-bg p-3 text-sm font-medium text-danger"
            >
              {error}
            </p>
          )}

          {task.eligible ? (
            <GlassButton
              variant="prominent"
              size="lg"
              block
              disabled={busy || stale}
              onClick={claim}
            >
              {busy ? "Booking..." : "I'll do it"}
            </GlassButton>
          ) : (
            <div className="flex items-start gap-3 rounded-glass bg-subtle p-4">
              <TaskIcon name="lock" className="mt-0.5 size-5 text-ink-muted" />
              <p className="text-sm text-ink-muted">
                {task.locked_reason ?? "Verified volunteers only"}. Ask your coordinator about
                getting verified for in-person help.
              </p>
            </div>
          )}
        </>
      )}
    </GlassSheet>
  );
}
