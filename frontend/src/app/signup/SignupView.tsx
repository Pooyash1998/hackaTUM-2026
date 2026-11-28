"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { GlassButton, GlassPill } from "@/components/glass";
import { cx } from "@/components/glass/cx";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import type { TimeWindow } from "@/lib/api";
import { createVolunteer, fakeLatency, signIn } from "@/lib/auth";
import { plainError } from "../volunteer/format";
import { AuthAside, AuthTopRow, Field, Spinner } from "../_auth/parts";

const CITIES: Record<string, string> = {
  Munich: "Germany",
  Berlin: "Germany",
  Hamburg: "Germany",
  Frankfurt: "Germany",
  Cologne: "Germany",
  Stuttgart: "Germany",
  Nairobi: "Kenya",
  Mombasa: "Kenya",
  Kisumu: "Kenya",
  Nakuru: "Kenya",
};
const LANGS = [
  "English",
  "German",
  "Swahili",
  "Kikuyu",
  "Luo",
  "Turkish",
  "Arabic",
  "French",
  "Russian",
  "Polish",
  "Italian",
  "Spanish",
];
const INTERESTS = [
  "football",
  "music",
  "cooking",
  "gardening",
  "history",
  "films",
  "reading",
  "faith",
  "travel",
  "coding",
  "photography",
  "card games",
  "radio",
  "fashion",
  "politics",
  "chess",
];
const DAYS = [
  ["mon", "Mon"],
  ["tue", "Tue"],
  ["wed", "Wed"],
  ["thu", "Thu"],
  ["fri", "Fri"],
  ["sat", "Sat"],
  ["sun", "Sun"],
] as const;
const TIMES = [
  { key: "morning", label: "Morning", start: "09:00", end: "12:00" },
  { key: "afternoon", label: "Afternoon", start: "13:00", end: "17:00" },
  { key: "evening", label: "Evening", start: "17:00", end: "20:00" },
];

const STEPS: { title: string; hint: string; icon: LineIconName }[] = [
  { title: "Create your account", hint: "Takes two minutes. No CV needed.", icon: "user" },
  {
    title: "Which languages do you speak?",
    hint: "We match you with seniors by language. Pick every language you can chat in.",
    icon: "globe",
  },
  {
    title: "What are you into?",
    hint: "Shared interests make the first call easier.",
    icon: "heart",
  },
  {
    title: "When are you free?",
    hint: "You'll see tasks in these slots first. You can change this later.",
    icon: "calendar",
  },
];

const toggle = (list: string[], x: string) =>
  list.includes(x) ? list.filter((y) => y !== x) : [...list, x];

export function SignupView() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("Munich");
  const [adult, setAdult] = useState(false);
  const [langs, setLangs] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [times, setTimes] = useState<string[]>(["afternoon"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState<string | null>(null);

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (step === 0) {
      if (!name.trim()) e.name = "Tell us your first name.";
      if (!email.includes("@")) e.email = "Enter a valid email address.";
      const n = Number(age);
      if (!age || !Number.isFinite(n)) e.age = "Enter your age.";
      else if (n < 18) e.age = "Volunteers need to be 18 or older.";
      if (!adult) e.adult = "Please confirm before you continue.";
    }
    if (step === 1 && langs.length === 0) e.step = "Pick at least one language.";
    if (step === 2 && interests.length === 0) e.step = "Pick at least one interest.";
    if (step === 3 && (days.length === 0 || times.length === 0))
      e.step = "Pick at least one day and one time.";
    return e;
  }

  async function next(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    setFail(null);
    const availability: TimeWindow[] = DAYS.filter(([d]) => days.includes(d)).flatMap(([d]) =>
      TIMES.filter((t) => times.includes(t.key)).map((t) => ({
        day: d,
        start: t.start,
        end: t.end,
      })),
    );
    try {
      const [v] = await Promise.all([
        createVolunteer({
          name: name.trim(),
          age: Number(age),
          city,
          country: CITIES[city],
          languages: langs,
          interests,
          availability,
        }),
        fakeLatency(),
      ]);
      router.push(signIn({ role: "volunteer", id: v.id, name: v.name, email: email.trim() }));
    } catch (err) {
      setFail(plainError(err));
      setBusy(false);
    }
  }

  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <AuthAside title="Your first call could be this week.">
        <ul className="flex flex-col gap-3">
          {STEPS.map((x, i) => (
            <li
              key={x.title}
              className={cx(
                "flex items-center gap-3 rounded-2xl px-4 py-3 transition-colors",
                i === step ? "bg-white text-heading" : "bg-white/10 text-white/85",
              )}
            >
              <span
                className={cx(
                  "flex size-9 items-center justify-center rounded-full",
                  i < step
                    ? "bg-success text-white"
                    : i === step
                      ? "bg-brand-50 text-brand"
                      : "bg-white/15",
                )}
              >
                <LineIcon name={i < step ? "check" : x.icon} className="size-5" />
              </span>
              <span className="font-semibold">{x.title}</span>
            </li>
          ))}
        </ul>
      </AuthAside>

      <main className="mx-auto flex w-full max-w-md flex-col gap-7 px-4 pb-12 lg:justify-center lg:py-14">
        <AuthTopRow>
          <Link href="/login" className="text-sm font-semibold text-brand">
            Log in
          </Link>
        </AuthTopRow>

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-brand">
              Step {step + 1} of {STEPS.length}
            </span>
            <span className="text-ink-muted">Volunteer sign up</span>
          </div>
          <div
            className="grid grid-cols-4 gap-1.5"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={STEPS.length}
            aria-valuenow={step + 1}
            aria-label="Sign up progress"
          >
            {STEPS.map((x, i) => (
              <span
                key={x.title}
                className={cx(
                  "h-1.5 rounded-full transition-colors",
                  i <= step ? "bg-brand" : "bg-brand-100",
                )}
              />
            ))}
          </div>
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="text-4xl tracking-tight">{s.title}</h1>
          <p className="text-ink-muted">{s.hint}</p>
        </header>

        <form onSubmit={next} noValidate className="flex flex-col gap-5">
          {step === 0 && (
            <>
              <Field
                label="First name"
                icon="user"
                autoComplete="given-name"
                placeholder="Amani"
                value={name}
                error={errors.name}
                onChange={(e) => setName(e.target.value)}
              />
              <Field
                label="Email"
                icon="mail"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                error={errors.email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="grid grid-cols-[1fr_1.4fr] gap-3">
                <Field
                  label="Age"
                  type="number"
                  inputMode="numeric"
                  min={18}
                  max={99}
                  placeholder="20"
                  value={age}
                  error={errors.age}
                  onChange={(e) => setAge(e.target.value)}
                />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="f-city" className="px-1 text-sm font-semibold text-heading">
                    City
                  </label>
                  <div className="relative">
                    <select
                      id="f-city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="h-12 w-full appearance-none rounded-full border-[1.5px] border-line bg-white pr-10 pl-5 text-base text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand-100"
                    >
                      {Object.keys(CITIES).map((c) => (
                        <option key={c} value={c}>
                          {c}, {CITIES[c]}
                        </option>
                      ))}
                    </select>
                    <LineIcon
                      name="chevronRight"
                      className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 rotate-90 text-ink-muted"
                    />
                  </div>
                </div>
              </div>
              <label className="flex cursor-pointer items-start gap-3 px-1 text-sm">
                <input
                  type="checkbox"
                  checked={adult}
                  onChange={(e) => setAdult(e.target.checked)}
                  aria-invalid={errors.adult ? true : undefined}
                  className="mt-0.5 size-5 shrink-0 accent-[var(--brand)]"
                />
                <span className="text-ink">
                  I am 18 or older and agree to the volunteer code of conduct.
                  {errors.adult && (
                    <span role="alert" className="block font-medium text-danger">
                      {errors.adult}
                    </span>
                  )}
                </span>
              </label>
            </>
          )}

          {step === 1 && (
            <div className="flex flex-wrap gap-2">
              {LANGS.map((l) => (
                <GlassPill
                  key={l}
                  selected={langs.includes(l)}
                  onClick={() => setLangs((v) => toggle(v, l))}
                >
                  {l}
                </GlassPill>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((x) => (
                <GlassPill
                  key={x}
                  selected={interests.includes(x)}
                  onClick={() => setInterests((v) => toggle(v, x))}
                  className="capitalize"
                >
                  {x}
                </GlassPill>
              ))}
            </div>
          )}

          {step === 3 && (
            <>
              <div className="flex flex-col gap-2">
                <p className="px-1 text-sm font-semibold text-heading">Days</p>
                <div className="grid grid-cols-7 gap-1.5">
                  {DAYS.map(([d, label]) => (
                    <GlassPill
                      key={d}
                      selected={days.includes(d)}
                      onClick={() => setDays((v) => toggle(v, d))}
                      className="justify-center px-0!"
                    >
                      {label}
                    </GlassPill>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="px-1 text-sm font-semibold text-heading">Times</p>
                <div className="grid grid-cols-3 gap-2">
                  {TIMES.map((t) => (
                    <GlassPill
                      key={t.key}
                      selected={times.includes(t.key)}
                      onClick={() => setTimes((v) => toggle(v, t.key))}
                      className="flex-col justify-center gap-0! py-2"
                    >
                      {t.label}
                      <span className="text-[11px] font-medium opacity-75">
                        {t.start} to {t.end}
                      </span>
                    </GlassPill>
                  ))}
                </div>
              </div>
            </>
          )}

          {errors.step && (
            <p role="alert" className="px-1 text-sm font-medium text-danger">
              {errors.step}
            </p>
          )}
          {fail && (
            <p role="alert" className="rounded-2xl bg-danger-bg px-4 py-3 text-sm text-danger">
              {fail}
            </p>
          )}

          <div className="flex gap-3 pt-1">
            {step > 0 && (
              <GlassButton size="lg" disabled={busy} onClick={() => setStep(step - 1)}>
                Back
              </GlassButton>
            )}
            <GlassButton type="submit" variant="prominent" size="lg" block disabled={busy}>
              {busy ? (
                <>
                  <Spinner className="size-5" /> Creating your account
                </>
              ) : last ? (
                "Create account"
              ) : (
                <>
                  Continue <LineIcon name="arrowRight" className="size-5" />
                </>
              )}
            </GlassButton>
          </div>
        </form>

        {step === 0 && (
          <div className="flex gap-3 rounded-[20px] bg-brand-50 p-4 text-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white text-brand">
              <LineIcon name="building" className="size-5" />
            </span>
            <p className="text-ink">
              <span className="font-semibold text-heading">
                Running a care home or sponsoring rewards?
              </span>{" "}
              We onboard coordinators and sponsors personally.{" "}
              <a href="mailto:partners@mzee.app" className="font-semibold text-brand">
                Request access
              </a>{" "}
              or{" "}
              <Link href="/login" className="font-semibold text-brand">
                try a demo account
              </Link>
              .
            </p>
          </div>
        )}

        <p className="text-center text-sm text-ink-muted">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand">
            Log in
          </Link>
        </p>
      </main>
    </div>
  );
}
