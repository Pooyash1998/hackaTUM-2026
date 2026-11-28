import { GlassPill, Surface } from "@/components/glass";
import type { Category, Senior, TaskMode } from "@/lib/api";
import { SeniorAvatar } from "../Avatar";
import { CAT_SHORT } from "../catalog";
import { CategoryIcon, UiIcon } from "../icons";
import { formatDate, formatDuration, partOfDay, relativeDay, zoneFor } from "../time";

type Props = {
  senior: Senior;
  category?: Category;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  mode: TaskMode;
  language: string;
};

const SMALL_CAPS = "text-[11px] font-semibold tracking-wider text-ink-muted uppercase";

// The task as volunteers will see it on their board (job card style)
export function TaskPreview(p: Props) {
  const place =
    p.mode === "remote" ? "Remote, video call in the app" : p.senior.city || "In person";
  return (
    <Surface strong className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <UiIcon name="coins" className="size-6 self-center text-brand" />
          <span className="font-display text-3xl font-semibold text-heading tabular-nums">
            {p.category?.credits ?? 0}
          </span>
          <span className="text-sm text-ink-muted">credits</span>
        </div>
        {p.category && (
          <span
            data-cat={p.category.key}
            className="inline-flex min-h-7 shrink-0 items-center gap-1.5 rounded-full bg-cat-bg px-3 text-xs font-semibold text-cat-fg"
          >
            <CategoryIcon category={p.category.key} className="size-3.5" />
            {CAT_SHORT[p.category.key] ?? p.category.label}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <p className="font-display text-lg leading-snug font-semibold text-heading">
          {p.title || "Your task title"}
        </p>
        {p.description && <p className="text-sm text-ink-muted">{p.description}</p>}
      </div>

      <ul className="flex flex-col gap-2.5 text-sm">
        <li className="flex items-center gap-3">
          <UiIcon name={p.mode === "remote" ? "video" : "mapPin"} className="size-4 text-brand" />
          {place}
        </li>
        <li className="flex items-center gap-3">
          <UiIcon name="calendar" className="size-4 text-brand" />
          <span className="flex-1">{formatDate(p.date)}</span>
          <span className={SMALL_CAPS}>{relativeDay(p.date, zoneFor(p.senior.country))}</span>
        </li>
        <li className="flex items-center gap-3">
          <UiIcon name="clock" className="size-4 text-brand" />
          <span className="flex-1 tabular-nums">
            {p.time}, {formatDuration(p.duration)}
          </span>
          <span className={SMALL_CAPS}>{partOfDay(p.time)}</span>
        </li>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <span className="flex items-center gap-2 text-sm">
          <SeniorAvatar id={p.senior.id} name={p.senior.first_name} size="sm" />
          <span>
            {p.senior.first_name}
            {p.senior.age ? `, ${p.senior.age}` : ""}
          </span>
        </span>
        <span className="flex flex-wrap gap-2">
          {p.language && (
            <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full border-[1.5px] border-brand px-3 text-xs font-semibold text-brand">
              <UiIcon name="globe" className="size-3.5" />
              {p.language}
            </span>
          )}
          {p.category?.requires_verified && p.mode === "in_person" && (
            <GlassPill>
              <UiIcon name="shield" className="size-3.5" />
              Verified only
            </GlassPill>
          )}
        </span>
      </div>
    </Surface>
  );
}
