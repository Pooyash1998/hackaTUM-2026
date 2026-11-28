"use client";

import { useEffect, useRef, useState } from "react";
import { GlassButton, GlassGroup, GlassPill, Surface } from "@/components/glass";
import {
  api,
  taskApi,
  type Category,
  type Senior,
  type TaskMode,
  type TaskResult,
} from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { CategoryIcon } from "../icons";
import { FIELD, LABEL, SECTION, TEXTAREA } from "../fields";
import {
  addMinutes,
  dayKey,
  formatDuration,
  formatWhen,
  nextDate,
  zoneFor,
  zonedToUtc,
} from "../time";

const TITLES: Record<string, (n: string) => string> = {
  chat: (n) => `Video chat with ${n}`,
  reading: (n) => `Read aloud to ${n}`,
  tech: (n) => `Help ${n} with the phone`,
  letters: (n) => `Help ${n} with a letter`,
  visit: (n) => `Visit ${n} for coffee and a chat`,
  walk: (n) => `Go for a walk with ${n}`,
  errands: (n) => `Do the shopping for ${n}`,
  household: (n) => `Help ${n} with small jobs at home`,
  appointment: (n) => `Go with ${n} to an appointment`,
  christmas: (n) => `Help ${n} hang the Christmas lights`,
  evening: (n) => `Keep ${n} company in the evening`,
  event: (n) => `Help at ${n}'s care home party`,
};

const SHORT: Record<string, string> = {
  chat: "Chat",
  reading: "Read or play",
  tech: "Tech help",
  letters: "Letters",
  visit: "Visit",
  walk: "Walk",
  errands: "Errands",
  household: "Jobs at home",
  appointment: "Appointment",
  christmas: "Christmas",
  evening: "Evening",
  event: "Care home event",
};

// categories that can be done either way
const BOTH_MODES = new Set(["tech"]);
const DURATIONS = [30, 45, 60, 90, 120, 180, 240];
const DEMO_CATEGORY = "chat";

const modesOf = (c: Category): TaskMode[] =>
  BOTH_MODES.has(c.key) ? ["remote", "in_person"] : [c.mode];
const titleFor = (c: Category | undefined, s: Senior) =>
  (c && TITLES[c.key]?.(s.first_name)) ?? `${c?.label ?? "Help"} with ${s.first_name}`;
const descFor = (s: Senior) => (s.interests[0] ? `${s.first_name} loves ${s.interests[0]}.` : "");

function names(list: string[]) {
  if (list.length <= 1) return list.join("");
  return `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

type Draft = {
  category: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: number;
  mode: TaskMode;
  language: string;
};

// Defaults from the senior's profile and the category so the demo is two taps
function draftFor(s: Senior, c: Category | undefined): Draft {
  const slot = s.availability[0];
  return {
    category: c?.key ?? DEMO_CATEGORY,
    title: titleFor(c, s),
    description: descFor(s),
    date: nextDate(slot?.day ?? "thu", zoneFor(s.country)),
    time: slot?.start ?? "14:00",
    duration: c?.duration_minutes ?? 30,
    mode: c?.mode ?? "remote",
    language: s.languages[0] ?? "",
  };
}

export function PostTaskForm() {
  const me = useIdentity();
  const [seniors, setSeniors] = useState<Senior[] | null>(null);
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [seniorId, setSeniorId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [titleEdited, setTitleEdited] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TaskResult | null>(null);
  const picked = useRef<number | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "coordinator") return;
    let live = true;
    setLoadError(null);
    Promise.all([api.seniors(meId), taskApi.categories()])
      .then(([rows, cats]) => {
        if (!live) return;
        setSeniors(rows);
        setCategories(cats);
        // keep the current pick when the tab is shown again
        const cur = picked.current;
        if (cur !== null && rows.some((s) => s.id === cur)) return;
        const first = rows[0] ?? null;
        picked.current = first?.id ?? null;
        setSeniorId(picked.current);
        setTitleEdited(false);
        setDraft(
          first ? draftFor(first, cats.find((c) => c.key === DEMO_CATEGORY) ?? cats[0]) : null,
        );
      })
      .catch((e) => live && setLoadError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId, me?.role]);

  const senior = seniors?.find((s) => s.id === seniorId) ?? null;
  const category = categories?.find((c) => c.key === draft?.category);
  const update = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  function pickSenior(s: Senior) {
    picked.current = s.id;
    setSeniorId(s.id);
    setTitleEdited(false);
    setDraft((d) => {
      const next = draftFor(s, category);
      return d ? { ...next, duration: d.duration, mode: d.mode } : next;
    });
    setError(null);
  }

  function pickCategory(c: Category) {
    if (!senior) return;
    update({
      category: c.key,
      duration: c.duration_minutes,
      mode: c.mode,
      ...(titleEdited ? {} : { title: titleFor(c, senior) }),
    });
    setError(null);
  }

  async function submit() {
    if (!senior || !draft || !category) return;
    const title = draft.title.trim();
    if (!title) return setError("Give the task a short title.");
    const tz = zoneFor(senior.country);
    const start = zonedToUtc(draft.date, draft.time, tz);
    if (isNaN(start.getTime())) return setError("Pick a date and a start time.");
    if (start.getTime() < Date.now()) return setError("Pick a time in the future.");
    setBusy(true);
    setError(null);
    try {
      setResult(
        await api.postTask({
          senior_id: senior.id,
          category: category.key,
          title,
          description: draft.description.trim(),
          starts_at: start.toISOString(),
          duration_minutes: draft.duration,
          mode: draft.mode,
          language: draft.language,
          type: draft.mode === "remote" ? "call" : category.key === "event" ? "event" : "visit",
          time_window: {
            day: dayKey(draft.date),
            start: draft.time,
            end: addMinutes(draft.time, draft.duration),
          },
          note: draft.description.trim(),
        }),
      );
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusy(false);
    }
  }

  if (result) {
    const who = result.request.senior_first_name;
    const first = result.matches.map((m) => m.volunteer_name);
    const r = result.request;
    return (
      <>
        <header className="flex flex-col gap-1">
          <h1 className="text-3xl font-semibold tracking-tight">Posted.</h1>
          <p className="text-ink-muted">
            {first.length > 0
              ? `Shown first to ${names(first)}.`
              : `It is on the board for volunteers who speak ${draft?.language || "the same language"}.`}
          </p>
        </header>

        <Surface className="flex flex-col gap-1">
          <p className="font-semibold tracking-tight">{r.title ?? draft?.title}</p>
          <p className="text-sm text-ink-muted">
            {[
              who,
              r.starts_at ? formatWhen(r.starts_at, zoneFor(senior?.country)) : r.time_label,
              r.credits !== undefined ? `${r.credits} credits` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </Surface>

        {result.matches.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className={SECTION}>Picked for this task</h2>
            <Surface className="py-0">
              <ul className="divide-y divide-line">
                {result.matches.map((m) => (
                  <li key={m.id} className="flex flex-col gap-0.5 py-3">
                    <p className="font-medium">{m.volunteer_name}</p>
                    <p className="text-sm text-ink-muted">{m.reason}</p>
                  </li>
                ))}
              </ul>
            </Surface>
          </section>
        )}

        <GlassButton size="lg" block onClick={() => setResult(null)}>
          Post another task
        </GlassButton>
      </>
    );
  }

  const modes = category ? modesOf(category) : [];

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight">Post a task</h1>
        <p className="text-ink-muted">
          Volunteers who speak the same language see it on their board.
        </p>
      </header>

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load the form.</p>
          <p className="text-sm text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!seniors && !loadError && <p className="text-sm text-ink-muted">Loading...</p>}

      {seniors && seniors.length === 0 && (
        <Surface className="flex flex-col gap-3 py-8 text-center">
          <p className="font-semibold">No seniors yet</p>
          <p className="text-sm text-ink-muted">Add a senior first, then post a task.</p>
          <GlassButton block href="/coordinator/seniors">
            Add a senior
          </GlassButton>
        </Surface>
      )}

      {seniors && senior && draft && categories && (
        <form
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>What</legend>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((c) => {
                const on = c.key === draft.category;
                return (
                  <GlassButton
                    key={c.key}
                    aria-pressed={on}
                    onClick={() => pickCategory(c)}
                    className={`h-auto! min-h-20 flex-col gap-1! rounded-glass! px-2! py-3 text-center whitespace-normal! ${on ? "border-ink! bg-subtle!" : ""}`}
                  >
                    <CategoryIcon
                      category={c.key}
                      className={on ? "size-5" : "size-5 text-ink-muted"}
                    />
                    <span className="text-xs leading-tight font-medium">
                      {SHORT[c.key] ?? c.label}
                    </span>
                    <span className="text-xs text-ink-muted tabular-nums">{c.credits} credits</span>
                  </GlassButton>
                );
              })}
            </div>
            {category && (
              <p className="text-sm text-ink-muted">
                {category.label}. {formatDuration(category.duration_minutes)},{" "}
                {category.mode === "remote" ? "remote" : "in person"}
                {category.requires_verified && draft.mode === "in_person"
                  ? ", verified volunteers only"
                  : ""}
                . {category.safety_note}
              </p>
            )}
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>For</legend>
            <div className="flex flex-wrap gap-2">
              {seniors.map((s) => (
                <GlassPill key={s.id} selected={s.id === senior.id} onClick={() => pickSenior(s)}>
                  {s.first_name}
                </GlassPill>
              ))}
            </div>
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className={LABEL}>Title</span>
            <input
              className={FIELD}
              value={draft.title}
              maxLength={120}
              onChange={(e) => {
                setTitleEdited(true);
                update({ title: e.target.value });
              }}
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className={LABEL}>Description</span>
            <textarea
              rows={3}
              className={TEXTAREA}
              placeholder="What will you do together? Anything the volunteer should know?"
              value={draft.description}
              onChange={(e) => update({ description: e.target.value })}
            />
          </label>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>When ({senior.country} time)</legend>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                aria-label="Date"
                className={FIELD}
                value={draft.date}
                onChange={(e) => update({ date: e.target.value })}
              />
              <input
                type="time"
                aria-label="Start time"
                className={FIELD}
                value={draft.time}
                onChange={(e) => update({ time: e.target.value })}
              />
            </div>
            <select
              aria-label="How long"
              className={FIELD}
              value={draft.duration}
              onChange={(e) => update({ duration: Number(e.target.value) })}
            >
              {[...new Set([...DURATIONS, draft.duration])]
                .sort((a, b) => a - b)
                .map((m) => (
                  <option key={m} value={m}>
                    {formatDuration(m)}
                  </option>
                ))}
            </select>
          </fieldset>

          {modes.length > 1 && (
            <fieldset className="flex flex-col gap-2">
              <legend className={`${LABEL} mb-2`}>How</legend>
              <GlassGroup className="self-start">
                {modes.map((m) => (
                  <GlassPill
                    key={m}
                    selected={draft.mode === m}
                    onClick={() => update({ mode: m })}
                  >
                    {m === "remote" ? "Remote" : "In person"}
                  </GlassPill>
                ))}
              </GlassGroup>
            </fieldset>
          )}

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>Language</legend>
            <div className="flex flex-wrap gap-2">
              {senior.languages.map((l) => (
                <GlassPill
                  key={l}
                  selected={draft.language === l}
                  onClick={() => update({ language: l })}
                >
                  {l}
                </GlassPill>
              ))}
            </div>
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <GlassButton type="submit" variant="prominent" size="lg" block disabled={busy}>
            {busy ? "Posting..." : "Post task"}
          </GlassButton>
        </form>
      )}
    </>
  );
}
