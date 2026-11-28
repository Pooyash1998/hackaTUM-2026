import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar, SeniorAvatar } from "@/components/Avatar";
import { GlassButton, GlassPanel, Surface } from "@/components/glass";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { Logo } from "@/components/Logo";
import { ImpactStrip } from "./_landing/ImpactStrip";
import { LandingNav } from "./_landing/LandingNav";

const STEPS: { icon: LineIconName; title: string; text: string }[] = [
  {
    icon: "search",
    title: "Pick a task",
    text: "Care homes post what their residents need: a call, a walk, help with a new phone.",
  },
  {
    icon: "phone",
    title: "Spend time together",
    text: "Call through Mzee in a language you share, or visit in person once you are verified.",
  },
  {
    icon: "gift",
    title: "Earn learning tools",
    text: "Confirmed time turns into credits for data bundles, laptops and courses, paid by sponsors.",
  },
];

const SPONSORS = [
  "IMC",
  "Christmas Together",
  "Munich Community Foundation",
  "Mombasa Coast Trust",
];
const CROWD = ["Lukas", "Brian", "Aylin", "Faith", "Omar"];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold tracking-wide text-brand uppercase">{children}</p>;
}

function HeroVisual() {
  return (
    <div className="relative mx-auto h-[340px] w-full max-w-[440px] md:h-[400px]" aria-hidden>
      <span className="deco-plus top-4 left-6 text-white" />
      <span className="deco-plus top-1/2 right-0 scale-125 text-white" />
      <span className="deco-plus bottom-2 left-1/3 scale-75 text-white" />

      {/* the three bubbles */}
      <div className="absolute top-6 left-1/2 -translate-x-[70%]">
        <SeniorAvatar
          id={1}
          name="Grace"
          size="2xl"
          className="rounded-full shadow-[var(--shadow-pop)] [&_img]:ring-[6px] [&_img]:ring-white/25"
        />
      </div>
      <div className="absolute top-0 right-6 md:right-10">
        <Avatar
          id={1}
          name="Amani"
          size="xl"
          className="rounded-full [&_img]:ring-[5px] [&_img]:ring-white/25"
        />
      </div>
      <div className="absolute top-28 left-2 md:top-36 md:left-4">
        <Avatar
          id={7}
          name="Faith"
          size="lg"
          className="rounded-full [&_img]:ring-4 [&_img]:ring-white/25"
        />
      </div>

      {/* greeting bubble */}
      <div className="absolute top-[100px] right-0 rounded-2xl rounded-bl-sm bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm md:right-2">
        Habari, Grace!
      </div>

      {/* mini task card */}
      <div className="absolute right-2 bottom-4 left-10 rotate-[-3deg] rounded-[20px] bg-white p-4 text-ink shadow-[var(--shadow-pop)] md:left-16">
        <div className="flex items-start justify-between gap-3">
          <p className="flex items-baseline gap-1.5 font-display text-3xl font-semibold text-heading tabular-nums">
            10 <span className="text-sm font-semibold text-ink-muted">credits</span>
          </p>
          <span
            data-cat="chat"
            className="rounded-full bg-cat-bg px-3 py-1 text-xs font-semibold text-cat-fg"
          >
            Chat
          </span>
        </div>
        <p className="mt-1 font-semibold text-heading">Phone call with Grace, 79</p>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-muted">
          <span className="flex items-center gap-1.5">
            <LineIcon name="clock" className="size-4" /> Thu 14:00
          </span>
          <span className="flex items-center gap-1.5">
            <LineIcon name="globe" className="size-4" /> Swahili
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-sm">
          <Avatar id={1} name="Amani" size="xs" />
          <span className="font-medium">Amani accepted</span>
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-success">
            <LineIcon name="check" className="size-3" strokeWidth={2.5} /> Matched
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-dvh bg-canvas">
      <LandingNav />

      <main className="mx-auto flex max-w-6xl flex-col gap-20 px-4 pt-4 pb-16 md:gap-28 md:px-6 md:pt-8">
        {/* hero */}
        <section className="flex flex-col gap-8">
          <GlassPanel
            variant="brand"
            className="grid items-center gap-8 px-6 py-10 md:px-12 md:py-14 lg:grid-cols-[1.1fr_1fr]"
          >
            <div className="relative z-10 flex flex-col gap-6">
              <span className="inline-flex items-center gap-2 self-start rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold">
                <LineIcon name="sparkles" className="size-4" />
                Intergenerational volunteering
              </span>
              <h1 className="font-display text-5xl leading-[0.95] font-semibold tracking-tight text-white! md:text-7xl">
                Gen Z,
                <br />
                meet Mzee.
              </h1>
              <p className="max-w-md text-lg text-white/85">
                Young volunteers keep lonely seniors company in a language they share, and earn
                learning tools paid for by sponsors.
              </p>
              <div className="flex flex-wrap gap-3">
                <GlassButton
                  size="lg"
                  href="/signup"
                  className="border-white! bg-white! text-brand! hover:bg-brand-50!"
                >
                  Start volunteering
                  <LineIcon name="arrowRight" className="size-5" />
                </GlassButton>
                <GlassButton
                  size="lg"
                  href="/login"
                  className="border-white/60! bg-transparent! text-white! hover:bg-white/10!"
                >
                  I run a care home
                </GlassButton>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <div className="flex -space-x-2">
                  {CROWD.map((n, i) => (
                    <Avatar
                      key={n}
                      id={i + 2}
                      name={n}
                      size="sm"
                      className="[&_img]:ring-2 [&_img]:ring-brand"
                    />
                  ))}
                </div>
                <p className="text-sm text-white/85">
                  <span className="font-semibold text-white">150 volunteers</span> in Kenya and
                  Germany
                </p>
              </div>
            </div>
            <HeroVisual />
          </GlassPanel>

          <div className="flex flex-col items-center gap-4 md:flex-row md:justify-center md:gap-8">
            <p className="text-sm text-ink-muted">Rewards funded by</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              {SPONSORS.map((s) => (
                <li
                  key={s}
                  className="font-display text-lg font-semibold tracking-tight text-heading/50"
                >
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* how it works */}
        <section id="how" className="flex scroll-mt-24 flex-col gap-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="text-4xl tracking-tight md:text-5xl">Company in three steps.</h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <Surface className="flex h-full flex-col gap-4 p-6">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand">
                      <LineIcon name={s.icon} className="size-6" />
                    </span>
                    <span className="font-display text-5xl font-semibold text-brand-100">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="text-xl">{s.title}</h3>
                  <p className="text-ink-muted">{s.text}</p>
                </Surface>
              </li>
            ))}
          </ol>
        </section>

        {/* audiences */}
        <section id="who" className="flex scroll-mt-24 flex-col gap-8">
          <div className="flex max-w-2xl flex-col gap-3">
            <Eyebrow>Who it&apos;s for</Eyebrow>
            <h2 className="text-4xl tracking-tight md:text-5xl">One platform, three sides.</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Surface className="flex flex-col gap-4 p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-brand-50 text-brand">
                <LineIcon name="heart" className="size-6" />
              </span>
              <h3 className="text-2xl">Volunteers</h3>
              <p className="flex-1 text-ink-muted">
                Pick tasks that fit your week. Earn up to 100 credits a week for laptops, data and
                courses.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 font-semibold text-brand"
              >
                Start volunteering <LineIcon name="arrowRight" className="size-4" />
              </Link>
            </Surface>
            <GlassPanel variant="lavender" className="flex flex-col gap-4 p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-white text-brand">
                <LineIcon name="building" className="size-6" />
              </span>
              <h3 className="text-2xl">Care homes</h3>
              <p className="flex-1 text-ink-muted">
                Post what your residents need. We match a volunteer who speaks their language and
                you confirm every visit.
              </p>
              <Link
                href="/login"
                className="relative inline-flex items-center gap-1.5 font-semibold text-brand"
              >
                Coordinator login <LineIcon name="arrowRight" className="size-4" />
              </Link>
            </GlassPanel>
            <GlassPanel variant="dark" className="flex flex-col gap-4 p-6">
              <span className="flex size-12 items-center justify-center rounded-full bg-white/15 text-white">
                <LineIcon name="chart" className="size-6" />
              </span>
              <h3 className="text-2xl text-white!">Sponsors</h3>
              <p className="flex-1 text-white/80">
                One budget helps twice: seniors get company, students get tools. Watch it happen on
                a live dashboard.
              </p>
              <Link
                href="/login"
                className="relative inline-flex items-center gap-1.5 font-semibold text-white"
              >
                See the dashboard <LineIcon name="arrowRight" className="size-4" />
              </Link>
            </GlassPanel>
          </div>
        </section>

        {/* impact */}
        <section id="impact" className="scroll-mt-24">
          <GlassPanel variant="lavender" className="flex flex-col gap-8 px-6 py-10 md:px-10">
            <span className="deco-plus top-8 right-12 text-brand" />
            <div className="relative grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-end">
              <div className="flex flex-col gap-3">
                <Eyebrow>Impact so far</Eyebrow>
                <h2 className="text-4xl tracking-tight md:text-5xl">
                  One budget.
                  <br />
                  Two people helped.
                </h2>
              </div>
              <figure className="flex items-start gap-4 rounded-[20px] bg-white p-5 shadow-[var(--shadow-card)]">
                <SeniorAvatar id={1} name="Grace" size="lg" />
                <div className="flex flex-col gap-2">
                  <blockquote className="font-display text-lg leading-snug text-heading">
                    &ldquo;Amani calls every Thursday. We talk about football and she tells me about
                    Munich. I look forward to it all week.&rdquo;
                  </blockquote>
                  <figcaption className="text-sm text-ink-muted">Grace, 79, Nairobi</figcaption>
                </div>
              </figure>
            </div>
            <div className="relative">
              <ImpactStrip />
            </div>
          </GlassPanel>
        </section>

        {/* closing call to action */}
        <section className="flex flex-col items-center gap-5 text-center">
          <h2 className="max-w-xl text-4xl tracking-tight md:text-5xl">
            Someone is waiting for your call.
          </h2>
          <p className="max-w-md text-lg text-ink-muted">
            It takes two minutes to sign up and twenty to make someone&apos;s week.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <GlassButton size="lg" href="/signup">
              Create an account
            </GlassButton>
            <GlassButton size="lg" href="/login">
              Try a demo account
            </GlassButton>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 md:flex-row md:justify-between md:px-6">
          <div className="flex max-w-xs flex-col gap-3">
            <Logo size="md" />
            <p className="text-sm text-ink-muted">
              Mzee is Swahili for elder. We connect young volunteers with seniors who would like
              some company.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm">
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-heading">Product</p>
              <a href="#how" className="text-ink-muted hover:text-brand">
                How it works
              </a>
              <a href="#impact" className="text-ink-muted hover:text-brand">
                Impact
              </a>
              <Link href="/styleguide" className="text-ink-muted hover:text-brand">
                Design system
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="font-semibold text-heading">Account</p>
              <Link href="/login" className="text-ink-muted hover:text-brand">
                Log in
              </Link>
              <Link href="/signup" className="text-ink-muted hover:text-brand">
                Sign up
              </Link>
            </div>
          </div>
        </div>
        <div className="border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink-muted md:px-6">
            &copy; 2026 Mzee. Built at hackaTUM in Munich.
          </p>
        </div>
      </footer>
    </div>
  );
}
