"use client";

import { useEffect, useRef, useState } from "react";
import { GlassButton, GlassGroup, GlassPill, Surface } from "@/components/glass";
import { api, type RequestResult, type Senior, type TimeWindow } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { FIELD, LABEL } from "../fields";

const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;

const DEFAULT_WINDOW: TimeWindow = { day: "thu", start: "14:00", end: "17:00" };

type Draft = {
  type: "call" | "visit";
  language: string;
  window: TimeWindow;
  note: string;
};

// Defaults come from the senior's profile so the demo is one tap
function draftFor(s: Senior): Draft {
  return {
    type: "call",
    language: s.languages[0] ?? "",
    window: s.availability[0] ?? DEFAULT_WINDOW,
    note: s.interests[0] ? `${s.first_name} loves ${s.interests[0]}.` : "",
  };
}

export function RequestForm() {
  const me = useIdentity();
  const [seniors, setSeniors] = useState<Senior[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [seniorId, setSeniorId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RequestResult | null>(null);
  const picked = useRef<number | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "coordinator") return;
    let live = true;
    setLoadError(null);
    api
      .seniors(meId)
      .then((rows) => {
        if (!live) return;
        setSeniors(rows);
        // keep the current pick when the tab is shown again
        const cur = picked.current;
        if (cur !== null && rows.some((s) => s.id === cur)) return;
        const first = rows[0] ?? null;
        picked.current = first?.id ?? null;
        setSeniorId(picked.current);
        setDraft(first ? draftFor(first) : null);
      })
      .catch((e) => live && setLoadError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId, me?.role]);

  const senior = seniors?.find((s) => s.id === seniorId) ?? null;

  function pick(s: Senior) {
    picked.current = s.id;
    setSeniorId(s.id);
    setDraft(draftFor(s));
    setError(null);
  }

  const update = (patch: Partial<Draft>) => setDraft((d) => (d ? { ...d, ...patch } : d));
  const setWindow = (patch: Partial<TimeWindow>) =>
    setDraft((d) => (d ? { ...d, window: { ...d.window, ...patch } } : d));

  async function submit() {
    if (!senior || !draft) return;
    if (draft.window.start >= draft.window.end) {
      setError("The end time must be after the start time.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      setResult(
        await api.postRequest({
          senior_id: senior.id,
          type: draft.type,
          language: draft.language,
          time_window: draft.window,
          note: draft.note.trim(),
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
    return (
      <>
        <header className="flex flex-col gap-1 px-1">
          <h1 className="text-3xl font-bold tracking-tight">
            {result.matches.length > 0 ? "Request sent" : "No match yet"}
          </h1>
          <p className="text-ink-muted">
            {result.matches.length > 0
              ? `We asked the best volunteers to keep ${who} company.`
              : `Nobody fits this time and language right now. Try another day or time.`}
          </p>
        </header>
        <ul className="flex flex-col gap-3">
          {result.matches.map((m, i) => (
            <li key={m.id}>
              <Surface className="flex flex-col gap-1">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xl font-semibold">Offer sent to {m.volunteer_name}</p>
                  <span className="shrink-0 text-sm text-ink-muted tabular-nums">
                    {i === 0 ? "Best match, " : ""}score {m.score.toFixed(1)}
                  </span>
                </div>
                <p className="text-lg">{m.reason}</p>
              </Surface>
            </li>
          ))}
        </ul>
        <GlassButton size="lg" block onClick={() => setResult(null)}>
          New request
        </GlassButton>
      </>
    );
  }

  return (
    <>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Ask for company</h1>
        <p className="text-ink-muted">
          Pick a senior. We find a volunteer who speaks their language.
        </p>
      </header>

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load your seniors.</p>
          <p className="text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!seniors && !loadError && <p className="px-1 text-ink-muted">Loading...</p>}

      {seniors && seniors.length === 0 && (
        <Surface className="flex flex-col gap-3 py-8 text-center">
          <p className="text-lg font-semibold">No seniors yet</p>
          <p className="text-ink-muted">Add a senior first, then ask for a call.</p>
          <GlassButton block href="/coordinator/seniors">
            Add a senior
          </GlassButton>
        </Surface>
      )}

      {seniors && senior && draft && (
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>Who</legend>
            <GlassGroup className="flex-wrap rounded-[1.75rem]!">
              {seniors.map((s) => (
                <GlassPill key={s.id} selected={s.id === senior.id} onClick={() => pick(s)}>
                  {s.first_name}
                </GlassPill>
              ))}
            </GlassGroup>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>How</legend>
            <GlassGroup className="self-start">
              <GlassPill selected={draft.type === "call"} onClick={() => update({ type: "call" })}>
                Video call
              </GlassPill>
              <GlassPill
                selected={draft.type === "visit"}
                onClick={() => update({ type: "visit" })}
              >
                Visit
              </GlassPill>
            </GlassGroup>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>Language</legend>
            <GlassGroup className="flex-wrap self-start rounded-[1.75rem]!">
              {senior.languages.map((l) => (
                <GlassPill
                  key={l}
                  selected={draft.language === l}
                  onClick={() => update({ language: l })}
                >
                  {l}
                </GlassPill>
              ))}
            </GlassGroup>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className={`${LABEL} mb-2`}>When ({senior.country} time)</legend>
            <select
              aria-label="Day"
              className={FIELD}
              value={draft.window.day}
              onChange={(e) => setWindow({ day: e.target.value })}
            >
              {DAYS.map(([v, label]) => (
                <option key={v} value={v}>
                  {label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <input
                type="time"
                aria-label="From"
                className={FIELD}
                value={draft.window.start}
                onChange={(e) => setWindow({ start: e.target.value })}
              />
              <span className="shrink-0 text-ink-muted">to</span>
              <input
                type="time"
                aria-label="Until"
                className={FIELD}
                value={draft.window.end}
                onChange={(e) => setWindow({ end: e.target.value })}
              />
            </div>
          </fieldset>

          <label className="flex flex-col gap-2">
            <span className={LABEL}>Note for the volunteer</span>
            <textarea
              rows={2}
              className={`${FIELD} py-3`}
              value={draft.note}
              onChange={(e) => update({ note: e.target.value })}
            />
          </label>

          {error && <p className="px-1 text-ink-muted">{error}</p>}

          <GlassButton type="submit" variant="prominent" size="lg" block disabled={busy}>
            {busy ? "Finding a volunteer..." : "Send request"}
          </GlassButton>
        </form>
      )}
    </>
  );
}
