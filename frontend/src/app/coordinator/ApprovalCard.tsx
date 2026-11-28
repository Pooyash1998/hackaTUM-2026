"use client";

import { GlassButton, GlassPill, Surface } from "@/components/glass";
import type { Approval } from "@/lib/api";
import { Avatar } from "./Avatar";
import { CAT_SHORT } from "./catalog";
import { SKILL_LABEL } from "./fields";
import { CategoryIcon, UiIcon } from "./icons";
import { formatDuration, formatWhen, zoneFor } from "./time";

const VERBS = new Set(
  "help keep pick show read video visit go walk take run play bake write decorate set fix call chat sort bring join accompany sit cook translate explain fill water hang teach make do look".split(
    " ",
  ),
);

// "Amani" + "Help Herbert hang his lights" -> "Amani wants to help Herbert hang his lights"
export function wantsTo(name: string, title: string) {
  const first = title.split(" ")[0] ?? "";
  if (VERBS.has(first.toLowerCase()))
    return `${name} wants to ${first.toLowerCase()}${title.slice(first.length)}`;
  return `${name} wants to help: ${title}`;
}

const thumbs = (rate: number) => Math.round(rate > 1 ? rate : rate * 100);

type Props = {
  approval: Approval;
  primary: boolean;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
};

export function ApprovalCard({ approval: a, primary, busy, onApprove, onReject }: Props) {
  const t = a.task;
  const v = a.volunteer;
  const where =
    t.mode === "remote" ? "Remote" : [t.district, t.city].filter(Boolean).join(", ") || "In person";
  const skills = v.skills.map((s) => SKILL_LABEL[s] ?? s);

  return (
    <Surface className="flex flex-col gap-4 p-5">
      <div className="flex items-start gap-3">
        <Avatar
          id={a.volunteer_id}
          name={v.name}
          size="lg"
          badge={v.verified ? "verified" : undefined}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-display text-lg leading-snug font-semibold text-heading">
            {wantsTo(v.name, t.title)}
          </p>
          <p className="text-sm text-ink-muted">
            {[v.age, v.city].filter(Boolean).join(", ")}
            {v.languages.length > 0 && ` · Speaks ${v.languages.join(", ")}`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {v.verified && (
          <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-success-bg px-3 text-xs font-semibold text-success">
            <UiIcon name="shield" className="size-3.5" />
            Verified
          </span>
        )}
        <GlassPill className="tabular-nums">
          <UiIcon name="heart" className="size-3.5" />
          {v.sessions_done} {v.sessions_done === 1 ? "visit" : "visits"}
        </GlassPill>
        {v.thumbs_up_rate !== null && v.sessions_done > 0 && (
          <GlassPill className="tabular-nums">
            <UiIcon name="thumbUp" className="size-3.5" />
            {thumbs(v.thumbs_up_rate)}% thumbs up
          </GlassPill>
        )}
        {skills.map((s) => (
          <GlassPill key={s}>{s}</GlassPill>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-glass bg-canvas p-4">
        <div className="flex items-center justify-between gap-3">
          <span
            data-cat={t.category}
            className="inline-flex min-h-7 items-center gap-1.5 rounded-full bg-cat-bg px-3 text-xs font-semibold text-cat-fg"
          >
            <CategoryIcon category={t.category} className="size-3.5" />
            {CAT_SHORT[t.category] ?? t.category}
          </span>
          <span className="inline-flex items-center gap-1 font-display font-semibold text-heading tabular-nums">
            <UiIcon name="coins" className="size-4 text-brand" />
            {t.credits}
          </span>
        </div>
        <p className="flex items-center gap-2 text-sm">
          <UiIcon name="calendar" className="size-4 shrink-0 text-brand" />
          {formatWhen(t.starts_at, zoneFor(t.senior_country))}, {formatDuration(t.duration_minutes)}
        </p>
        <p className="flex items-center gap-2 text-sm">
          <UiIcon
            name={t.mode === "remote" ? "video" : "mapPin"}
            className="size-4 shrink-0 text-brand"
          />
          {where}
        </p>
        {a.reason && <p className="text-sm text-ink-muted">{a.reason}</p>}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <GlassButton block disabled={busy} onClick={onReject}>
          Not this time
        </GlassButton>
        <GlassButton
          block
          variant={primary ? "prominent" : "glass"}
          disabled={busy}
          onClick={onApprove}
        >
          <UiIcon name="check" className="size-5" />
          Approve
        </GlassButton>
      </div>
    </Surface>
  );
}
