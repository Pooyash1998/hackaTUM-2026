"use client";

import { useEffect, useState } from "react";
import { GlassPanel, GlassPill, Surface } from "@/components/glass";
import { LineIcon } from "@/components/LineIcon";
import {
  api,
  taskApi,
  type Board as BoardData,
  type BoardTask,
  type Category,
  type Wallet,
} from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { plainError } from "../format";
import { CATEGORY_SHORT } from "./CategoryIcon";
import { Face } from "./Face";
import { TaskCard } from "./TaskCard";
import { TaskSheet } from "./TaskSheet";

function Section({
  title,
  tasks,
  onOpen,
}: {
  title: string;
  tasks: BoardTask[];
  onOpen: (t: BoardTask) => void;
}) {
  if (tasks.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="px-1 text-xl font-semibold">
        {title}{" "}
        <span className="text-base font-medium text-ink-muted tabular-nums">{tasks.length}</span>
      </h2>
      <ul className="flex flex-col gap-3">
        {tasks.map((t) => (
          <li key={t.id}>
            <TaskCard task={t} onOpen={() => onOpen(t)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Board() {
  const me = useIdentity();
  const meId = me?.id;
  const [category, setCategory] = useState<string | null>(null);
  const [board, setBoard] = useState<BoardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string | null>>({});
  const [open, setOpen] = useState<BoardTask | null>(null);
  const [reload, setReload] = useState(0);
  const [wallet, setWallet] = useState<Wallet | null>(null);

  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    setError(null);
    taskApi
      .board(meId, category ?? undefined)
      .then((b) => live && setBoard(b))
      .catch((e) => live && setError(plainError(e)));
    return () => {
      live = false;
    };
  }, [meId, category, reload]);

  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    api
      .wallet(meId)
      .then((w) => live && setWallet(w))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [meId, reload]);

  useEffect(() => {
    let live = true;
    taskApi
      .categories()
      .then((cs: Category[]) => {
        if (live) setNotes(Object.fromEntries(cs.map((c) => [c.key, c.safety_note])));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const tasks = board?.tasks ?? [];
  const regulars = tasks.filter((t) => t.regular);
  const picked = tasks.filter((t) => !t.regular && t.picked_for_you);
  const rest = tasks.filter((t) => !t.regular && !t.picked_for_you);
  const more = [...rest.filter((t) => t.eligible), ...rest.filter((t) => !t.eligible)];
  const total = board?.categories.reduce((s, c) => s + c.count, 0) ?? 0;
  const chips = board?.categories.filter((c) => c.count > 0 || c.key === category) ?? [];

  return (
    <>
      <Hero name={me?.name ?? ""} total={board ? total : null} wallet={wallet} />

      {board && (
        <div className="sticky top-14 z-10 -mx-4 bg-canvas py-2 md:top-28">
          <div
            role="group"
            aria-label="Categories"
            className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 [&::-webkit-scrollbar]:hidden"
          >
            <GlassPill selected={category === null} onClick={() => setCategory(null)}>
              All <span className="tabular-nums opacity-70">{total}</span>
            </GlassPill>
            {chips.map((c) => (
              <GlassPill
                key={c.key}
                selected={category === c.key}
                onClick={() => setCategory(category === c.key ? null : c.key)}
              >
                <span data-cat={c.key} aria-hidden className="size-2.5 rounded-full bg-cat-fg" />
                {CATEGORY_SHORT[c.key] ?? c.label}{" "}
                <span className="tabular-nums opacity-70">{c.count}</span>
              </GlassPill>
            ))}
          </div>
        </div>
      )}

      {error && (
        <Surface>
          <p className="font-medium">Could not load tasks.</p>
          <p className="text-sm text-ink-muted">{error}</p>
        </Surface>
      )}

      {!board && !error && (
        <div className="flex flex-col gap-3" aria-label="Loading tasks">
          {[0, 1, 2].map((i) => (
            <Surface key={i} className="h-32 animate-pulse bg-subtle motion-reduce:animate-none" />
          ))}
        </div>
      )}

      {board && tasks.length === 0 && (
        <Surface className="flex flex-col gap-1 py-8 text-center">
          <p className="font-medium">No open tasks here right now</p>
          <p className="text-sm text-ink-muted">
            New tasks come in every day. Try another category or check back later.
          </p>
        </Surface>
      )}

      <Section title="Your regulars" tasks={regulars} onOpen={setOpen} />
      <Section title="Picked for you" tasks={picked} onOpen={setOpen} />
      <Section title="More tasks" tasks={more} onOpen={setOpen} />

      <TaskSheet
        task={open}
        volunteerId={meId}
        safetyNote={open ? (notes[open.category] ?? null) : null}
        onClose={(changed) => {
          setOpen(null);
          if (changed) setReload((n) => n + 1);
        }}
      />
    </>
  );
}

function Hero({
  name,
  total,
  wallet,
}: {
  name: string;
  total: number | null;
  wallet: Wallet | null;
}) {
  const cap = wallet?.weekly_cap ?? 0;
  const week = wallet?.earned_this_week ?? 0;
  return (
    <GlassPanel variant="lavender" className="flex flex-col gap-5">
      <span aria-hidden className="deco-plus top-5 right-24 text-brand" />
      <span aria-hidden className="deco-plus right-8 bottom-16 scale-75 text-brand" />
      <div className="flex items-center gap-3">
        {name && <Face name={name} />}
        <div className="flex flex-col">
          <h1 className="text-2xl">Hi {name || "there"}</h1>
          <p className="text-sm text-ink-muted">Pick something that fits your week.</p>
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="font-display text-5xl leading-none font-semibold tracking-tight text-heading tabular-nums">
          {total ?? "..."}
        </span>
        <span className="pb-1 font-medium text-heading">tasks waiting for you</span>
      </div>
      {cap > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="flex items-center gap-1.5 text-sm font-medium text-heading">
            <LineIcon name="coins" className="size-4 text-brand" />
            <span className="tabular-nums">
              {week} of {cap} credits this week
            </span>
          </p>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={cap}
            aria-valuenow={week}
            aria-label="Credits earned this week"
            className="h-2 w-full overflow-hidden rounded-full bg-brand-200"
          >
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.min(100, (week / cap) * 100)}%` }}
            />
          </div>
        </div>
      )}
    </GlassPanel>
  );
}
