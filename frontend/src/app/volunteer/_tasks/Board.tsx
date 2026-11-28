"use client";

import { useEffect, useMemo, useState } from "react";
import { GlassButton, GlassPanel, GlassPill, GlassSheet, Surface } from "@/components/glass";
import { Avatar } from "@/components/Avatar";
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
import {
  EMPTY,
  FilterPanel,
  activeChips,
  activeCount,
  applyFilters,
  type Filters,
  type Sort,
} from "./Filters";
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
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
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
  const [f, setF] = useState<Filters>(EMPTY);
  const [sort, setSort] = useState<Sort>("best");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [myLanguages, setMyLanguages] = useState<string[]>([]);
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
      .board(meId)
      .then((b) => live && setBoard(b))
      .catch((e) => live && setError(plainError(e)));
    api
      .volunteer(meId)
      .then((v) => live && setMyLanguages(v.languages))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [meId, reload]);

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

  const all = board?.tasks ?? [];
  const tasks = useMemo(() => applyFilters(all, f, sort), [all, f, sort]);
  const regulars = tasks.filter((t) => t.regular);
  const rest = tasks.filter((t) => !t.regular);
  const total = all.length;
  const nFilters = activeCount(f);
  const chips = activeChips(f);
  const panel = board && (
    <FilterPanel f={f} set={setF} categories={board.categories} myLanguages={myLanguages} />
  );

  return (
    <>
      <Hero name={me?.name ?? ""} id={meId} total={board ? total : null} wallet={wallet} />

      {/* toolbar: search, sort, mobile filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-end gap-3">
          <h2 className="text-2xl">Find tasks</h2>
          {board && (
            <span className="pb-0.5 text-sm text-ink-muted tabular-nums">
              {tasks.length} of {total}
            </span>
          )}
        </div>
        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">Search tasks</span>
          <LineIcon
            name="search"
            className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={f.q}
            onChange={(e) => setF({ ...f, q: e.target.value })}
            placeholder="Search by name, place or task"
            className="h-11 w-full rounded-full border-[1.5px] border-line bg-white pr-4 pl-10 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand-100"
          />
        </label>
        <div className="flex gap-2">
          <label className="relative">
            <span className="sr-only">Sort</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="h-11 appearance-none rounded-full border-[1.5px] border-line bg-white pr-9 pl-4 text-sm font-semibold text-heading outline-none focus:border-brand"
            >
              <option value="best">Best match</option>
              <option value="soonest">Soonest</option>
              <option value="credits">Most credits</option>
              <option value="nearest">Nearest</option>
            </select>
            <LineIcon
              name="chevronRight"
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 rotate-90 text-ink-muted"
            />
          </label>
          <GlassButton className="lg:hidden" onClick={() => setFiltersOpen(true)}>
            Filters{nFilters > 0 && ` (${nFilters})`}
          </GlassButton>
        </div>
      </div>

      <div className="flex items-start gap-6">
        {/* desktop filter sidebar */}
        {board && (
          <aside className="sticky top-24 hidden max-h-[calc(100dvh-7rem)] w-72 shrink-0 overflow-y-auto lg:block">
            <Surface className="p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-lg">Filters</h3>
                {nFilters > 0 && (
                  <button
                    type="button"
                    onClick={() => setF({ ...EMPTY, q: f.q })}
                    className="text-sm font-semibold text-brand hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
              {panel}
            </Surface>
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {chips.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {chips.map((c) => (
                <GlassPill key={c.label} selected onClick={() => setF(c.clear(f))}>
                  {c.label} <span aria-hidden>×</span>
                </GlassPill>
              ))}
            </div>
          )}

          {error && (
            <Surface>
              <p className="font-medium">Could not load tasks.</p>
              <p className="text-sm text-ink-muted">{error}</p>
            </Surface>
          )}

          {!board && !error && (
            <div
              className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3"
              aria-label="Loading tasks"
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <Surface
                  key={i}
                  className="h-56 animate-pulse bg-subtle motion-reduce:animate-none"
                />
              ))}
            </div>
          )}

          {board && tasks.length === 0 && (
            <Surface className="flex flex-col items-center gap-2 py-12 text-center">
              <span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand">
                <LineIcon name="search" className="size-5" />
              </span>
              <p className="font-semibold text-heading">No tasks match these filters</p>
              <p className="text-sm text-ink-muted">Try fewer filters or another day.</p>
              <GlassButton onClick={() => setF(EMPTY)}>Clear filters</GlassButton>
            </Surface>
          )}

          <Section title="Your regulars" tasks={regulars} onOpen={setOpen} />
          <Section
            title={regulars.length ? "More tasks" : "Open tasks"}
            tasks={rest}
            onOpen={setOpen}
          />
        </div>
      </div>

      <GlassSheet open={filtersOpen} onClose={() => setFiltersOpen(false)} title="Filters">
        {panel}
        <GlassButton variant="prominent" block onClick={() => setFiltersOpen(false)}>
          Show {tasks.length} tasks
        </GlassButton>
      </GlassSheet>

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
  id,
  total,
  wallet,
}: {
  name: string;
  id: number | undefined;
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
        {name && id !== undefined && <Avatar id={id} name={name} size="lg" ring />}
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
