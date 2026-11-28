"use client";

import { useEffect, useState } from "react";
import { GlassButton, GlassSheet, Surface } from "@/components/glass";
import { api, type Senior } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "@/app/volunteer/format";
import { Tag } from "@/app/volunteer/Tag";
import { FIELD, LABEL, NEED_LABEL } from "../fields";

const COUNTRIES = ["Kenya", "Germany"];

type Form = {
  first_name: string;
  age: string;
  country: string;
  city: string;
  languages: string;
  interests: string;
  needs: string[];
  consent: boolean;
};

const emptyForm = (country: string): Form => ({
  first_name: "",
  age: "",
  country,
  city: "",
  languages: "",
  interests: "",
  needs: [],
  consent: false,
});

const list = (s: string) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

export function SeniorList() {
  const me = useIdentity();
  const [seniors, setSeniors] = useState<Senior[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [home, setHome] = useState("Kenya");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Form>(emptyForm("Kenya"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<string | null>(null);

  const meId = me?.id;
  useEffect(() => {
    if (meId === undefined || me?.role !== "coordinator") return;
    let live = true;
    setLoadError(null);
    api
      .seniors(meId)
      .then((rows) => live && setSeniors(rows))
      .catch((e) => live && setLoadError(plainError(e)));
    api
      .coordinator(meId)
      .then((c) => live && COUNTRIES.includes(c.country) && setHome(c.country))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [meId, me?.role]);

  const set = (patch: Partial<Form>) => setForm((f) => ({ ...f, ...patch }));
  const canSave =
    form.first_name.trim() !== "" && list(form.languages).length > 0 && form.consent && !busy;

  function start() {
    setForm(emptyForm(home));
    setError(null);
    setOpen(true);
  }

  async function save() {
    if (meId === undefined || !canSave) return;
    const age = parseInt(form.age, 10);
    setBusy(true);
    setError(null);
    try {
      const s = await api.addSenior({
        first_name: form.first_name.trim(),
        age: Number.isFinite(age) ? age : null,
        country: form.country,
        city: form.city.trim(),
        languages: list(form.languages),
        interests: list(form.interests),
        accessibility_needs: form.needs,
        coordinator_id: meId,
        consent_recorded: form.consent,
      });
      setSeniors((cur) => [...(cur ?? []), s]);
      setAdded(`${s.first_name} is added. You can now ask for a call.`);
      setOpen(false);
    } catch (e) {
      setError(plainError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-3xl font-bold tracking-tight">Your seniors</h1>
        <p className="text-ink-muted">The people you look after.</p>
      </header>

      <GlassButton variant="prominent" size="lg" block onClick={start}>
        Add a senior
      </GlassButton>

      {added && (
        <p role="status" className="px-1 font-semibold text-green-800 dark:text-green-300">
          {added}
        </p>
      )}

      {loadError && (
        <Surface>
          <p className="font-semibold">Could not load your seniors.</p>
          <p className="text-ink-muted">{loadError}</p>
        </Surface>
      )}

      {!seniors && !loadError && <p className="px-1 text-ink-muted">Loading...</p>}

      {seniors && seniors.length === 0 && (
        <Surface className="py-8 text-center">
          <p className="text-lg font-semibold">No seniors yet</p>
        </Surface>
      )}

      <ul className="flex flex-col gap-3">
        {seniors?.map((s) => (
          <li key={s.id}>
            <Surface className="flex flex-col gap-2">
              <p className="text-xl font-semibold">
                {[s.first_name, s.age, [s.city, s.country].filter(Boolean).join(", ")]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              <div className="flex flex-wrap gap-2">
                {s.languages.map((l) => (
                  <Tag key={l}>{l}</Tag>
                ))}
              </div>
              {s.interests.length > 0 && (
                <p>
                  <span className="text-ink-muted">Likes </span>
                  {s.interests.join(", ")}
                </p>
              )}
              {s.accessibility_needs.length > 0 && (
                <p>
                  <span className="text-ink-muted">Needs </span>
                  {s.accessibility_needs.map((n) => NEED_LABEL[n] ?? n).join(", ")}
                </p>
              )}
            </Surface>
          </li>
        ))}
      </ul>

      <GlassSheet open={open} onClose={() => setOpen(false)} title="Add a senior">
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <label className="flex flex-col gap-2">
            <span className={LABEL}>First name</span>
            <input
              className={FIELD}
              value={form.first_name}
              autoComplete="off"
              onChange={(e) => set({ first_name: e.target.value })}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-2">
              <span className={LABEL}>Age</span>
              <input
                className={FIELD}
                inputMode="numeric"
                value={form.age}
                onChange={(e) => set({ age: e.target.value.replace(/\D/g, "") })}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className={LABEL}>Country</span>
              <select
                className={FIELD}
                value={form.country}
                onChange={(e) => set({ country: e.target.value })}
              >
                {COUNTRIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Town or city</span>
            <input
              className={FIELD}
              value={form.city}
              onChange={(e) => set({ city: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Languages</span>
            <input
              className={FIELD}
              placeholder="Swahili, English"
              value={form.languages}
              onChange={(e) => set({ languages: e.target.value })}
            />
          </label>
          <label className="flex flex-col gap-2">
            <span className={LABEL}>Likes</span>
            <input
              className={FIELD}
              placeholder="football, gardening"
              value={form.interests}
              onChange={(e) => set({ interests: e.target.value })}
            />
          </label>
          <fieldset className="flex flex-col gap-1">
            <legend className={`${LABEL} mb-1`}>Needs</legend>
            {Object.entries(NEED_LABEL).map(([key, label]) => (
              <label key={key} className="flex min-h-11 items-center gap-3 px-1">
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={form.needs.includes(key)}
                  onChange={(e) =>
                    set({
                      needs: e.target.checked
                        ? [...form.needs, key]
                        : form.needs.filter((n) => n !== key),
                    })
                  }
                />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="flex items-start gap-3 rounded-2xl bg-[var(--surface-border)] p-3">
            <input
              type="checkbox"
              className="mt-0.5 h-5 w-5 shrink-0"
              checked={form.consent}
              onChange={(e) => set({ consent: e.target.checked })}
            />
            <span>
              <span className="font-semibold">Consent recorded. </span>
              The senior, or their family or guardian, agreed to be matched with volunteers.
            </span>
          </label>
          {error && <p className="text-ink-muted">{error}</p>}
          <GlassButton type="submit" variant="prominent" size="lg" block disabled={!canSave}>
            {busy ? "Saving..." : "Save senior"}
          </GlassButton>
        </form>
      </GlassSheet>
    </>
  );
}
