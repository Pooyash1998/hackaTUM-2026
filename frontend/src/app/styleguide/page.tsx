"use client";

import { useState } from "react";
import {
  GlassBar,
  GlassButton,
  GlassGroup,
  GlassPanel,
  GlassPill,
  GlassSheet,
  Surface,
} from "@/components/glass";

const LANGS = ["Swahili", "German", "English", "Turkish"];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold tracking-wide text-ink-muted uppercase">{title}</h2>
      {children}
    </section>
  );
}

export default function StyleguidePage() {
  const [sheet, setSheet] = useState(false);
  const [langs, setLangs] = useState<string[]>(["Swahili"]);
  const [tab, setTab] = useState("Inbox");

  return (
    <>
      <GlassBar placement="top">
        <span className="px-4 font-semibold">Styleguide</span>
        <div className="ml-auto">
          <GlassButton variant="glass" href="/">
            Home
          </GlassButton>
        </div>
      </GlassBar>

      <main className="mx-auto flex max-w-xl flex-col gap-8 px-4 pt-24 pb-32">
        <Section title="GlassButton">
          <div className="flex flex-wrap gap-3">
            <GlassButton>Glass</GlassButton>
            <GlassButton variant="prominent">Prominent</GlassButton>
            <GlassButton variant="success">Success</GlassButton>
            <GlassButton variant="danger">Danger</GlassButton>
            <GlassButton disabled>Disabled</GlassButton>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <GlassButton size="lg">Large</GlassButton>
            <GlassButton icon aria-label="Add">
              +
            </GlassButton>
            <GlassButton icon size="lg" aria-label="Call">
              ☎
            </GlassButton>
          </div>
          <GlassButton variant="prominent" size="lg" block>
            Block prominent (one per screen)
          </GlassButton>
        </Section>

        <Section title="GlassPill">
          <div className="flex flex-wrap gap-2">
            <GlassPill>Static tag</GlassPill>
            <GlassPill selected>Selected tag</GlassPill>
          </div>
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
        </Section>

        <Section title="GlassGroup">
          <GlassGroup className="self-start">
            {["Inbox", "Wallet", "Shop"].map((t) => (
              <GlassPill key={t} selected={tab === t} onClick={() => setTab(t)}>
                {t}
              </GlassPill>
            ))}
          </GlassGroup>
          <GlassGroup className="self-start">
            <GlassButton>Decline</GlassButton>
            <GlassButton variant="prominent">Accept</GlassButton>
          </GlassGroup>
        </Section>

        <Section title="GlassPanel">
          <GlassPanel>
            <p className="font-semibold">Floating overlay card</p>
            <p className="text-sm">Short labels only. Long text goes on a Surface.</p>
          </GlassPanel>
          <GlassPanel variant="inner">Inner variant (no blur)</GlassPanel>
        </Section>

        <Section title="Surface (content, not glass)">
          <Surface>
            <p className="font-semibold">Grace, 79, near Nairobi</p>
            <p className="text-ink-muted">Speaks Swahili, likes football, free Thursdays</p>
          </Surface>
        </Section>

        <Section title="GlassSheet">
          <GlassButton onClick={() => setSheet(true)}>Open sheet</GlassButton>
          <GlassSheet open={sheet} onClose={() => setSheet(false)} title="Match details">
            <p>Grace would love a Swahili chat on Thursday afternoon.</p>
            <GlassButton variant="prominent" size="lg" block onClick={() => setSheet(false)}>
              Accept
            </GlassButton>
          </GlassSheet>
        </Section>
      </main>

      <GlassBar placement="tabs">
        {["Inbox", "Wallet", "Shop"].map((t) => (
          <GlassPill
            key={t}
            selected={tab === t}
            onClick={() => setTab(t)}
            className="flex-1 justify-center"
          >
            {t}
          </GlassPill>
        ))}
      </GlassBar>
    </>
  );
}
