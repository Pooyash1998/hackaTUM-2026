"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/Avatar";
import { GlassButton, GlassSheet } from "@/components/glass";
import { cx } from "@/components/glass/cx";
import { LineIcon } from "@/components/LineIcon";
import {
  ROLE_LABEL,
  STATIC_DEMO,
  accountForEmail,
  chooserAccounts,
  demoAccounts,
  fakeLatency,
  signIn,
  type Account,
} from "@/lib/auth";
import { useIdentity } from "@/lib/identity";
import {
  AppleGlyph,
  AuthAside,
  AuthTopRow,
  Field,
  GoogleGlyph,
  GraceQuote,
  Spinner,
} from "../_auth/parts";

type Provider = "google" | "apple";
const PROVIDER_LABEL: Record<Provider, string> = { google: "Google", apple: "Apple" };

const keyOf = (a: Account) => `${a.role}-${a.id}`;

export function LoginView() {
  const router = useRouter();
  const me = useIdentity();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [demo, setDemo] = useState<Account[]>(STATIC_DEMO);
  const [chooser, setChooser] = useState<{ provider: Provider; accounts: Account[] } | null>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  // the route stays mounted after sign-in; start clean every time it is shown again
  useEffect(() => {
    setBusy(null);
    setChooser(null);
    setPassword("");
    setErrors({});
  }, []);

  useEffect(() => {
    let live = true;
    demoAccounts()
      .then((d) => live && setDemo(d))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  async function go(a: Account, key: string) {
    setBusy(key);
    await fakeLatency();
    router.push(signIn(a));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Enter your email address.";
    else if (!email.includes("@")) next.email = "That doesn't look like an email address.";
    if (!password) next.password = "Enter your password.";
    setErrors(next);
    if (next.email || next.password) return;
    setBusy("email");
    const [a] = await Promise.all([accountForEmail(email.trim()), fakeLatency()]);
    router.push(signIn(a));
  }

  async function provider(p: Provider) {
    setBusy(p);
    const [accounts] = await Promise.all([chooserAccounts(), fakeLatency()]);
    setBusy(null);
    setChooser({ provider: p, accounts });
  }

  const locked = busy !== null;

  return (
    <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <AuthAside title="Somebody's week gets better when you log in.">
        <GraceQuote />
      </AuthAside>

      <main className="mx-auto flex w-full max-w-md flex-col gap-8 px-4 pb-12 lg:justify-center lg:py-14">
        <AuthTopRow>
          <Link href="/signup" className="text-sm font-semibold text-brand">
            Sign up
          </Link>
        </AuthTopRow>

        {me && (
          <div className="flex items-center gap-3 rounded-[20px] border-[1.5px] border-brand-200 bg-brand-50 p-3">
            <Avatar id={me.id} name={me.name} role={me.role} size="md" />
            <p className="min-w-0 flex-1 text-sm">
              Signed in as <span className="font-semibold text-heading">{me.name}</span>
            </p>
            <GlassButton href={`/${me.role}`} className="min-h-10! px-4!">
              Continue
            </GlassButton>
          </div>
        )}

        <header className="flex flex-col gap-2">
          <h1 className="text-4xl tracking-tight">Welcome back</h1>
          <p className="text-ink-muted">Log in to pick up where you left off.</p>
        </header>

        <div className="grid grid-cols-2 gap-3">
          {(["google", "apple"] as const).map((p) => (
            <GlassButton
              key={p}
              disabled={locked}
              onClick={() => provider(p)}
              className="border-line! bg-white! text-heading! hover:border-brand-200! hover:bg-brand-50!"
            >
              {busy === p ? <Spinner /> : p === "google" ? <GoogleGlyph /> : <AppleGlyph />}
              {PROVIDER_LABEL[p]}
            </GlassButton>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold tracking-wide text-ink-muted uppercase">
          <span className="h-px flex-1 bg-line" />
          or with email
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field
            ref={emailRef}
            label="Email"
            icon="mail"
            type="email"
            autoComplete="email"
            placeholder="amani@mzee.app"
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((x) => ({ ...x, email: undefined }));
            }}
          />
          <Field
            label="Password"
            icon="lock"
            type={showPw ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            error={errors.password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) setErrors((x) => ({ ...x, password: undefined }));
            }}
            trailing={
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label={showPw ? "Hide password" : "Show password"}
                aria-pressed={showPw}
                className={cx(
                  "flex size-9 items-center justify-center rounded-full transition-colors hover:bg-brand-50",
                  showPw ? "text-brand" : "text-ink-muted",
                )}
              >
                <LineIcon name="eye" className="size-5" />
              </button>
            }
          />
          <div className="flex items-center justify-between px-1 text-sm">
            <span className="text-ink-muted">Demo: any password works</span>
            <button
              type="button"
              className="font-semibold text-brand"
              onClick={() => emailRef.current?.focus()}
            >
              Forgot password?
            </button>
          </div>
          <GlassButton type="submit" variant="prominent" size="lg" block disabled={locked}>
            {busy === "email" ? (
              <>
                <Spinner className="size-5" /> Logging in
              </>
            ) : (
              "Log in"
            )}
          </GlassButton>
          <div className="flex items-center gap-3 text-xs font-semibold tracking-wider text-ink-muted uppercase">
            <span className="h-px flex-1 bg-line" />
            New to Mzee?
            <span className="h-px flex-1 bg-line" />
          </div>
          <GlassButton size="lg" block href="/signup">
            Create an account
          </GlassButton>
        </form>

        <section className="flex flex-col gap-3" aria-labelledby="demo-h">
          <div className="flex items-center justify-between">
            <h2 id="demo-h" className="text-lg">
              Demo accounts
            </h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand">
              One tap sign in
            </span>
          </div>
          <ul className="flex flex-col gap-2.5">
            {demo.map((a) => {
              const k = `demo-${keyOf(a)}`;
              return (
                <li key={k}>
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => go(a, k)}
                    className="surface group flex w-full items-center gap-3.5 p-3.5 text-left transition-colors hover:border-brand-200 disabled:opacity-60"
                  >
                    <Avatar id={a.id} name={a.name} role={a.role} size="lg" badge={a.role} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-display text-lg font-semibold text-heading">
                          {a.name}
                        </span>
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand">
                          {ROLE_LABEL[a.role]}
                        </span>
                      </span>
                      <span className="truncate text-sm text-ink-muted">
                        {a.subtitle.replace(`${ROLE_LABEL[a.role]}, `, "")}
                      </span>
                      <span className="truncate text-xs text-ink-muted/80">{a.email}</span>
                    </span>
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                      {busy === k ? <Spinner /> : <LineIcon name="arrowRight" className="size-5" />}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </main>

      <GlassSheet
        open={chooser !== null}
        onClose={() => !locked && setChooser(null)}
        title="Choose an account"
      >
        {chooser && (
          <>
            <p className="-mt-2 flex items-center gap-2 text-sm text-ink-muted">
              {chooser.provider === "google" ? <GoogleGlyph /> : <AppleGlyph />}
              to continue to Mzee with {PROVIDER_LABEL[chooser.provider]}
            </p>
            <ul className="-mx-2 flex flex-col">
              {chooser.accounts.map((a) => {
                const k = `pick-${keyOf(a)}`;
                return (
                  <li key={k}>
                    <button
                      type="button"
                      disabled={locked}
                      onClick={() => go(a, k)}
                      className="flex min-h-16 w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition-colors hover:bg-brand-50 disabled:opacity-60"
                    >
                      <Avatar id={a.id} name={a.name} role={a.role} size="md" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-semibold text-heading">{a.name}</span>
                        <span className="truncate text-sm text-ink-muted">{a.email}</span>
                      </span>
                      {busy === k ? (
                        <Spinner className="size-5 text-brand" />
                      ) : (
                        <span className="text-xs font-semibold text-ink-muted">
                          {ROLE_LABEL[a.role]}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              disabled={locked}
              onClick={() => {
                setChooser(null);
                emailRef.current?.focus();
              }}
              className="-mx-2 flex min-h-14 items-center gap-3 border-t border-line px-2 pt-3 text-left font-semibold text-brand"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-brand-50">
                <LineIcon name="user" className="size-5" />
              </span>
              Use another account
            </button>
          </>
        )}
      </GlassSheet>
    </div>
  );
}
