"use client";

import { useState, type ReactNode } from "react";
import {
  GlassBar,
  GlassButton,
  GlassGroup,
  GlassPanel,
  GlassPill,
  GlassSheet,
  Surface,
} from "@/components/glass";
import { Avatar, SeniorAvatar } from "@/components/Avatar";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { Logo } from "@/components/Logo";
import { Field } from "../_auth/parts";

const LANGS = ["Swahili", "German", "English", "Turkish"];
const CATS = [
  "chat",
  "reading",
  "tech",
  "letters",
  "visit",
  "walk",
  "errands",
  "household",
  "appointment",
  "christmas",
  "evening",
  "event",
];
const ICONS: LineIconName[] = [
  "heart",
  "clipboard",
  "chart",
  "coins",
  "clock",
  "users",
  "gift",
  "mapPin",
  "phoneOff",
  "check",
  "search",
  "chevronRight",
  "arrowRight",
  "user",
  "settings",
  "switch",
  "logOut",
  "calendar",
  "phone",
  "globe",
  "mail",
  "lock",
  "sparkles",
  "trendingUp",
  "building",
  "video",
  "fileText",
  "eye",
];
const PEOPLE = ["Amani", "Lukas", "Brian", "Aylin", "Faith", "Omar"];
const SENIORS = ["Grace", "Herr Weber", "Wanjiku", "Ingrid", "Otieno"];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg">{title}</h2>
      {children}
    </section>
  );
}

export default function StyleguidePage() {
  const [sheet, setSheet] = useState(false);
  const [langs, setLangs] = useState<string[]>(["Swahili"]);
  const [tab, setTab] = useState("Board");

  return (
    <>
      <GlassBar placement="top">
        <Logo size="sm" className="px-2" />
        <div className="ml-auto">
          <GlassButton href="/">Home</GlassButton>
        </div>
      </GlassBar>

      <main className="mx-auto flex max-w-3xl flex-col gap-10 px-4 pt-20 pb-32 md:px-6">
        <GlassPanel variant="brand" className="flex flex-col gap-2 py-8">
          <span className="deco-plus top-6 right-10" />
          <span className="deco-plus right-24 bottom-8 scale-75" />
          <p className="text-sm font-semibold text-white/80">Mzee design system</p>
          <h1 className="text-4xl text-white!">Bold, warm, violet.</h1>
          <p className="max-w-sm text-white/85">
            Lavender canvas, white cards, pill buttons and pastel tags.
          </p>
        </GlassPanel>

        <Section title="Buttons">
          <div className="flex flex-wrap gap-3">
            <GlassButton variant="prominent">Primary</GlassButton>
            <GlassButton>Secondary</GlassButton>
            <GlassButton variant="success">Success</GlassButton>
            <GlassButton variant="danger">Danger</GlassButton>
            <GlassButton disabled>Disabled</GlassButton>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <GlassButton size="lg">Large</GlassButton>
            <GlassButton icon aria-label="Like">
              <LineIcon name="heart" />
            </GlassButton>
            <GlassButton icon size="lg" variant="danger" aria-label="End call">
              <LineIcon name="phoneOff" />
            </GlassButton>
          </div>
        </Section>

        <Section title="Chips and category tags">
          <div className="flex flex-wrap gap-2">
            {LANGS.map((l) => (
              <GlassPill
                key={l}
                selected={langs.includes(l)}
                onClick={() =>
                  setLangs((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]))
                }
              >
                {l}
              </GlassPill>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <GlassPill>Static tag</GlassPill>
            {CATS.map((c) => (
              <span
                key={c}
                data-cat={c}
                className="inline-flex min-h-7 items-center rounded-full bg-cat-bg px-3 text-xs font-semibold text-cat-fg capitalize"
              >
                {c}
              </span>
            ))}
          </div>
          <GlassGroup className="self-start">
            {["Board", "My tasks", "Wallet"].map((t) => (
              <GlassPill key={t} selected={tab === t} onClick={() => setTab(t)}>
                {t}
              </GlassPill>
            ))}
          </GlassGroup>
        </Section>

        <Section title="Avatars">
          <Surface className="flex flex-col gap-5">
            <div className="flex flex-wrap items-end gap-3">
              {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
                <Avatar key={s} id={1} name="Amani" size={s} />
              ))}
              <Avatar id={1} name="Amani" size="xl" badge="verified" />
              <Avatar id={1} name="IMC" role="sponsor" size="xl" badge="sponsor" />
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm text-ink-muted">Volunteers</p>
              <div className="flex -space-x-3">
                {PEOPLE.map((n, i) => (
                  <Avatar key={n} id={i + 1} name={n} size="lg" ring />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-sm text-ink-muted">Seniors</p>
              <div className="flex -space-x-3">
                {SENIORS.map((n, i) => (
                  <SeniorAvatar key={n} id={i + 1} name={n} size="lg" ring />
                ))}
              </div>
            </div>
          </Surface>
        </Section>

        <Section title="Line icons">
          <div className="flex flex-wrap gap-3">
            {ICONS.map((i) => (
              <span
                key={i}
                title={i}
                className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand"
              >
                <LineIcon name={i} />
              </span>
            ))}
          </div>
        </Section>

        <Section title="Panels">
          <div className="grid gap-3 sm:grid-cols-3">
            <GlassPanel variant="brand" className="min-h-28">
              <p className="font-display text-lg font-semibold">Brand</p>
            </GlassPanel>
            <GlassPanel variant="dark" className="min-h-28">
              <p className="font-display text-lg font-semibold">Dark</p>
            </GlassPanel>
            <GlassPanel variant="lavender" className="min-h-28">
              <p className="font-display text-lg font-semibold">Lavender</p>
            </GlassPanel>
          </div>
        </Section>

        <Section title="Cards">
          <Surface className="flex items-center gap-3">
            <SeniorAvatar id={1} name="Grace" size="lg" />
            <div className="flex min-w-0 flex-col">
              <p className="font-semibold">Grace, 79, Kiambu</p>
              <p className="text-sm text-ink-muted">Swahili, football, free Thursdays</p>
            </div>
          </Surface>
          <Surface strong className="flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <p className="font-display text-3xl font-semibold text-heading tabular-nums">10</p>
              <span
                data-cat="chat"
                className="rounded-full bg-cat-bg px-3 py-1 text-xs font-semibold text-cat-fg"
              >
                Chat
              </span>
            </div>
            <p className="text-lg font-semibold">Phone call with Grace</p>
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <LineIcon name="clock" className="size-4" /> Thursday 14:00 to 17:00
            </p>
          </Surface>
        </Section>

        <Section title="Form fields">
          <Surface className="flex flex-col gap-4">
            <Field label="Email" icon="mail" placeholder="amani@mzee.app" />
            <Field label="Password" icon="lock" type="password" error="Enter your password." />
          </Surface>
        </Section>

        <Section title="Sheet">
          <GlassButton onClick={() => setSheet(true)}>Open sheet</GlassButton>
          <GlassSheet open={sheet} onClose={() => setSheet(false)} title="Match details">
            <p>Grace would love a Swahili chat on Thursday afternoon.</p>
            <GlassButton variant="prominent" size="lg" block onClick={() => setSheet(false)}>
              Accept
            </GlassButton>
          </GlassSheet>
        </Section>
      </main>
    </>
  );
}
