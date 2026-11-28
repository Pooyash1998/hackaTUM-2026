"use client";

import type { ReactNode } from "react";
import { GlassPill } from "@/components/glass";
import type { Board, BoardTask } from "@/lib/api";
import { CATEGORY_SHORT } from "./CategoryIcon";
import { taskLanguage } from "./taskFormat";

export type When = "any" | "today" | "week" | "next" | "date";
export type Sort = "best" | "soonest" | "credits" | "nearest";

export type Filters = {
  q: string;
  categories: string[];
  mode: "any" | "remote" | "in_person";
  when: When;
  date: string;
  maxKm: number;
  minCredits: number;
  languages: string[];
  canDoNow: boolean;
};

export const MAX_KM = 20;

export const EMPTY: Filters = {
  q: "",
  categories: [],
  mode: "any",
  when: "any",
  date: "",
  maxKm: MAX_KM,
  minCredits: 0,
  languages: [],
  canDoNow: false,
};

const DAY = 86400000;

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function matchesWhen(t: BoardTask, f: Filters) {
  const at = Date.parse(t.starts_at);
  const t0 = startOfToday();
  if (f.when === "today") return at >= t0 && at < t0 + DAY;
  if (f.when === "week") return at >= t0 && at < t0 + 7 * DAY;
  if (f.when === "next") return at >= t0 + 7 * DAY && at < t0 + 14 * DAY;
  if (f.when === "date" && f.date) {
    const d = new Date(`${f.date}T00:00:00`).getTime();
    return at >= d && at < d + DAY;
  }
  return true;
}

export function applyFilters(tasks: BoardTask[], f: Filters, sort: Sort) {
  const q = f.q.trim().toLowerCase();
  const out = tasks.filter((t) => {
    if (f.categories.length && !f.categories.includes(t.category)) return false;
    if (f.mode !== "any" && t.mode !== f.mode) return false;
    if (!matchesWhen(t, f)) return false;
    if (f.maxKm < MAX_KM && t.mode === "in_person" && (t.distance_km ?? 0) > f.maxKm) return false;
    if (t.credits < f.minCredits) return false;
    if (f.languages.length) {
      const langs = [taskLanguage(t), ...t.senior_languages];
      if (!f.languages.some((l) => langs.includes(l))) return false;
    }
    if (f.canDoNow && !t.eligible) return false;
    if (q) {
      const hay = [t.title, t.description, t.senior_first_name, t.district, t.city, t.reason]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  // backend order is "best match"; locked always last
  const key: Record<Sort, ((a: BoardTask, b: BoardTask) => number) | null> = {
    best: null,
    soonest: (a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at),
    credits: (a, b) => b.credits - a.credits,
    nearest: (a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0),
  };
  const cmp = key[sort];
  return out
    .map((t, i) => ({ t, i }))
    .sort(
      (a, b) =>
        Number(!a.t.eligible) - Number(!b.t.eligible) || (cmp ? cmp(a.t, b.t) : 0) || a.i - b.i,
    )
    .map((x) => x.t);
}

export function activeCount(f: Filters) {
  return (
    f.categories.length +
    (f.mode !== "any" ? 1 : 0) +
    (f.when !== "any" ? 1 : 0) +
    (f.maxKm < MAX_KM ? 1 : 0) +
    (f.minCredits > 0 ? 1 : 0) +
    f.languages.length +
    (f.canDoNow ? 1 : 0)
  );
}

const WHEN_LABEL: Record<When, string> = {
  any: "Any time",
  today: "Today",
  week: "This week",
  next: "Next week",
  date: "Pick date",
};

// Removable chips for the active filters
export function activeChips(f: Filters): { label: string; clear: (f: Filters) => Filters }[] {
  const chips: { label: string; clear: (f: Filters) => Filters }[] = [];
  for (const c of f.categories)
    chips.push({
      label: CATEGORY_SHORT[c] ?? c,
      clear: (x) => ({ ...x, categories: x.categories.filter((k) => k !== c) }),
    });
  if (f.mode !== "any")
    chips.push({
      label: f.mode === "remote" ? "Remote" : "In person",
      clear: (x) => ({ ...x, mode: "any" }),
    });
  if (f.when !== "any")
    chips.push({
      label: f.when === "date" && f.date ? f.date : WHEN_LABEL[f.when],
      clear: (x) => ({ ...x, when: "any", date: "" }),
    });
  if (f.maxKm < MAX_KM)
    chips.push({ label: `Within ${f.maxKm} km`, clear: (x) => ({ ...x, maxKm: MAX_KM }) });
  if (f.minCredits > 0)
    chips.push({ label: `${f.minCredits}+ credits`, clear: (x) => ({ ...x, minCredits: 0 }) });
  for (const l of f.languages)
    chips.push({
      label: l,
      clear: (x) => ({ ...x, languages: x.languages.filter((k) => k !== l) }),
    });
  if (f.canDoNow) chips.push({ label: "I can do now", clear: (x) => ({ ...x, canDoNow: false }) });
  return chips;
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2.5 border-t border-line pt-4 first:border-0 first:pt-0">
      <legend className="mb-2.5 text-xs font-semibold tracking-wider text-ink-muted uppercase">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

const toggle = (list: string[], v: string) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

type Props = {
  f: Filters;
  set: (f: Filters) => void;
  categories: Board["categories"];
  myLanguages: string[];
};

export function FilterPanel({ f, set, categories, myLanguages }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <Group title="Category">
        <div className="flex flex-col gap-0.5">
          {categories
            .filter((c) => c.count > 0 || f.categories.includes(c.key))
            .map((c) => (
              <label
                key={c.key}
                className="flex min-h-10 cursor-pointer items-center gap-3 rounded-control px-2 hover:bg-subtle"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-brand"
                  checked={f.categories.includes(c.key)}
                  onChange={() => set({ ...f, categories: toggle(f.categories, c.key) })}
                />
                <span data-cat={c.key} aria-hidden className="size-2.5 rounded-full bg-cat-fg" />
                <span className="flex-1 text-sm font-medium">{c.label}</span>
                <span className="text-xs text-ink-muted tabular-nums">{c.count}</span>
              </label>
            ))}
        </div>
      </Group>

      <Group title="Type">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["any", "Any"],
              ["remote", "Remote"],
              ["in_person", "In person"],
            ] as const
          ).map(([v, label]) => (
            <GlassPill key={v} selected={f.mode === v} onClick={() => set({ ...f, mode: v })}>
              {label}
            </GlassPill>
          ))}
        </div>
      </Group>

      <Group title="When">
        <div className="flex flex-wrap gap-2">
          {(["any", "today", "week", "next", "date"] as const).map((v) => (
            <GlassPill
              key={v}
              selected={f.when === v}
              onClick={() => set({ ...f, when: v, date: v === "date" ? f.date : "" })}
            >
              {WHEN_LABEL[v]}
            </GlassPill>
          ))}
        </div>
        {f.when === "date" && (
          <input
            type="date"
            aria-label="Date"
            value={f.date}
            onChange={(e) => set({ ...f, date: e.target.value })}
            className="h-11 rounded-control border-[1.5px] border-line bg-(--surface) px-4 text-sm"
          />
        )}
      </Group>

      <Group title="Distance (in person)">
        <input
          type="range"
          min={1}
          max={MAX_KM}
          step={1}
          value={f.maxKm}
          aria-label="Maximum distance in km"
          onChange={(e) => set({ ...f, maxKm: Number(e.target.value) })}
          className="w-full accent-brand"
        />
        <p className="text-sm text-ink-muted tabular-nums">
          {f.maxKm >= MAX_KM ? "Any distance" : `Within ${f.maxKm} km`}
        </p>
      </Group>

      <Group title="Min credits">
        <div className="flex flex-wrap gap-2">
          {[0, 15, 25, 40].map((v) => (
            <GlassPill
              key={v}
              selected={f.minCredits === v}
              onClick={() => set({ ...f, minCredits: v })}
            >
              {v === 0 ? "Any" : `${v}+`}
            </GlassPill>
          ))}
        </div>
      </Group>

      {myLanguages.length > 0 && (
        <Group title="Language">
          {myLanguages.map((l) => (
            <label key={l} className="flex min-h-9 cursor-pointer items-center gap-3 px-2">
              <input
                type="checkbox"
                className="size-4 accent-brand"
                checked={f.languages.includes(l)}
                onChange={() => set({ ...f, languages: toggle(f.languages, l) })}
              />
              <span className="text-sm font-medium">{l}</span>
            </label>
          ))}
        </Group>
      )}

      <Group title="Access">
        <label className="flex min-h-10 cursor-pointer items-center justify-between gap-3 px-2">
          <span className="text-sm font-medium">Only tasks I can do now</span>
          <button
            type="button"
            role="switch"
            aria-checked={f.canDoNow}
            onClick={() => set({ ...f, canDoNow: !f.canDoNow })}
            className={
              f.canDoNow
                ? "flex h-6 w-10 shrink-0 items-center justify-end rounded-full bg-brand p-0.5"
                : "flex h-6 w-10 shrink-0 items-center justify-start rounded-full bg-brand-200 p-0.5"
            }
          >
            <span className="size-5 rounded-full bg-(--surface) shadow-sm" />
          </button>
        </label>
      </Group>
    </div>
  );
}
