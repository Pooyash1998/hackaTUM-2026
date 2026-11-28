"use client";

import { useEffect, useRef, useState } from "react";
import type { WeekPoint } from "@/lib/api";

export type Metric = "hours" | "sessions" | "credits";
export const METRIC_LABEL: Record<Metric, string> = {
  hours: "Hours of company",
  sessions: "Confirmed sessions",
  credits: "Credits funded",
};

const fmt = (m: Metric, v: number) =>
  m === "hours"
    ? `${v.toLocaleString("en-GB", { maximumFractionDigits: 1 })} h`
    : v.toLocaleString("en-GB");

export const weekLabel = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / p / 2) * p * 2;
}

// Single-series weekly column chart, violet, last bar = current week (lighter, partial)
export function WeeklyBars({ points, metric }: { points: WeekPoint[]; metric: Metric }) {
  const [hover, setHover] = useState<number | null>(null);
  // draw at the real pixel width so text stays 11px at any size
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const H = 240;
  const pad = { l: 36, r: 8, t: 12, b: 26 };
  const vals = points.map((p) => p[metric]);
  const max = niceMax(Math.max(...vals, 0));
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const slot = iw / Math.max(points.length, 1);
  const bw = Math.min(36, slot - 2 * 6);
  const y = (v: number) => pad.t + ih - (v / max) * ih;
  const ticks = [0, max / 2, max];
  const h = hover !== null ? points[hover] : null;

  return (
    <div ref={box} className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="block max-w-full"
        role="img"
        aria-label={`${METRIC_LABEL[metric]} per week`}
        onMouseLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={pad.l}
              x2={W - pad.r}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--surface-border)"
              strokeWidth={1}
            />
            <text
              x={pad.l - 8}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
              className="fill-ink-muted text-[11px] tabular-nums"
            >
              {Math.round(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) => {
          const v = p[metric];
          const x = pad.l + i * slot + (slot - bw) / 2;
          const top = y(v);
          const hgt = Math.max(0, pad.t + ih - top);
          const current = i === points.length - 1;
          const r = Math.min(4, hgt);
          return (
            <g key={p.week_start} onMouseEnter={() => setHover(i)}>
              {/* wide hit target */}
              <rect x={pad.l + i * slot} y={pad.t} width={slot} height={ih} fill="transparent" />
              {hgt > 0 && (
                <path
                  d={`M${x},${pad.t + ih} V${top + r} Q${x},${top} ${x + r},${top} H${x + bw - r} Q${x + bw},${top} ${x + bw},${top + r} V${pad.t + ih} Z`}
                  fill={current ? "var(--brand-200)" : "var(--brand)"}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
              )}
              {(i % 2 === 1 || current) && (
                <text
                  x={pad.l + i * slot + slot / 2}
                  y={H - 8}
                  textAnchor="middle"
                  className="fill-ink-muted text-[11px]"
                >
                  {current ? "This week" : weekLabel(p.week_start)}
                </text>
              )}
            </g>
          );
        })}
        <line
          x1={pad.l}
          x2={W - pad.r}
          y1={pad.t + ih}
          y2={pad.t + ih}
          stroke="var(--ink-muted)"
          strokeOpacity={0.4}
        />
      </svg>
      {h && hover !== null && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: `${((pad.l + hover * slot + slot / 2) / W) * 100}%` }}
        >
          <p className="font-semibold text-heading">
            {hover === points.length - 1
              ? "This week (so far)"
              : `Week of ${weekLabel(h.week_start)}`}
          </p>
          <p className="text-ink tabular-nums">{fmt(metric, h[metric])}</p>
        </div>
      )}
    </div>
  );
}

// Horizontal magnitude bars, one hue
export function BarList({
  rows,
  unit,
}: {
  rows: { key: string; label: string; value: number; sub?: string; cat?: string }[];
  unit?: string;
}) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="flex flex-col gap-3.5">
      {rows.map((r) => (
        <li
          key={r.key}
          className="flex flex-col gap-1.5"
          title={`${r.label}: ${r.value}${unit ?? ""}`}
        >
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 font-semibold text-heading">
              {r.cat && (
                <span
                  data-cat={r.cat}
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full bg-cat-fg"
                />
              )}
              <span className="truncate">{r.label}</span>
            </span>
            <span className="shrink-0 text-ink tabular-nums">
              {r.value.toLocaleString("en-GB", { maximumFractionDigits: 1 })}
              {unit}
              {r.sub && <span className="ml-1.5 text-ink-muted">{r.sub}</span>}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-brand-50">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-700"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
