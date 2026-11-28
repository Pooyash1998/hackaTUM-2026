import type { ReactNode } from "react";
import { GlassPill, Surface } from "@/components/glass";
import { cx } from "@/components/glass/cx";
import { LineIcon } from "@/components/LineIcon";
import type { BoardTask } from "@/lib/api";
import { CategoryTag, TaskIcon } from "./CategoryIcon";
import { Face } from "./Face";
import {
  formatDay,
  formatDuration,
  formatPlace,
  formatTime,
  partOfDay,
  relativeDay,
  taskLanguage,
} from "./taskFormat";

function Fact({ icon, children, hint }: { icon: ReactNode; children: ReactNode; hint?: string }) {
  return (
    <p className="flex items-center gap-2.5 text-sm">
      <span className="text-brand">{icon}</span>
      <span>{children}</span>
      {hint && (
        <span className="text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
          {hint}
        </span>
      )}
    </p>
  );
}

export function Credits({ value, size = "lg" }: { value: number; size?: "md" | "lg" }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-heading">
      <LineIcon
        name="coins"
        className={size === "lg" ? "size-6 text-brand" : "size-5 text-brand"}
      />
      <span
        className={cx(
          "font-display font-semibold tracking-tight tabular-nums",
          size === "lg" ? "text-3xl" : "text-2xl",
        )}
      >
        +{value}
      </span>
      <span className="sr-only">credits</span>
    </span>
  );
}

export function TaskCard({ task, onOpen }: { task: BoardTask; onOpen: () => void }) {
  const locked = !task.eligible;
  const lang = taskLanguage(task);
  return (
    <Surface strong className={cx("p-0!", locked && "opacity-60")}>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full flex-col gap-3 rounded-glass p-5 text-left"
      >
        <div className="flex items-start justify-between gap-3">
          <Credits value={task.credits} />
          <CategoryTag category={task.category} />
        </div>

        <p className="font-display text-lg leading-snug font-semibold text-heading">{task.title}</p>

        <div className="flex flex-col gap-1.5">
          <Fact icon={<LineIcon name="mapPin" className="size-4" />}>{formatPlace(task)}</Fact>
          <Fact icon={<TaskIcon name="calendar" />} hint={relativeDay(task.starts_at)}>
            {formatDay(task.starts_at)}
          </Fact>
          <Fact
            icon={<LineIcon name="clock" className="size-4" />}
            hint={partOfDay(task.starts_at)}
          >
            {formatTime(task.starts_at)} · {formatDuration(task.duration_minutes)}
          </Fact>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
          <span className="flex min-w-0 items-center gap-2">
            <Face name={task.senior_first_name} size="sm" />
            <span className="truncate text-sm font-medium">
              with {task.senior_first_name}
              {task.senior_age ? `, ${task.senior_age}` : ""}
            </span>
          </span>
          {lang && (
            <span className="inline-flex min-h-7 shrink-0 items-center rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-dark">
              {lang}
            </span>
          )}
        </div>

        {task.reason && (
          <p className="flex items-start gap-2 text-sm text-ink-muted">
            <TaskIcon name="sparkle" className="mt-0.5 size-3.5 text-brand" />
            {task.reason}
          </p>
        )}

        {(locked || task.regular || task.picked_for_you) && (
          <div className="flex flex-wrap gap-2">
            {locked ? (
              <GlassPill>
                <TaskIcon name="lock" className="size-3.5" />
                {task.locked_reason ?? "Verified volunteers only"}
              </GlassPill>
            ) : (
              <GlassPill selected>{task.regular ? "Your regular" : "Picked for you"}</GlassPill>
            )}
          </div>
        )}
      </button>
    </Surface>
  );
}
