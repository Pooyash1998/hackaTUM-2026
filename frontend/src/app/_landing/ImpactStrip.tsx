"use client";

import { useEffect, useState } from "react";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { api } from "@/lib/api";

type Stat = { icon: LineIconName; value: number; label: string; suffix?: string };

// Shown when the backend is not reachable
const FALLBACK: Stat[] = [
  { icon: "clock", value: 420, label: "Hours of company" },
  { icon: "users", value: 64, label: "Seniors reached" },
  { icon: "heart", value: 150, label: "Young volunteers" },
  { icon: "gift", value: 60, label: "Learning tools redeemed" },
];

const num = (n: number) => Math.round(n).toLocaleString("en-GB");

export function ImpactStrip() {
  const [stats, setStats] = useState<Stat[]>(FALLBACK);

  useEffect(() => {
    let live = true;
    api
      .dashboard(1)
      .then((d) => {
        if (!live) return;
        setStats([
          { icon: "clock", value: d.hours_of_company, label: "Hours of company" },
          { icon: "users", value: d.seniors_reached, label: "Seniors reached" },
          { icon: "heart", value: d.volunteers_supported, label: "Young volunteers" },
          { icon: "gift", value: d.rewards_redeemed, label: "Learning tools redeemed" },
        ]);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col gap-3 rounded-[20px] bg-white/70 p-5">
          <span className="flex size-10 items-center justify-center rounded-full bg-white text-brand">
            <LineIcon name={s.icon} />
          </span>
          <p className="font-display text-4xl font-semibold tracking-tight text-heading tabular-nums">
            {num(s.value)}
          </p>
          <p className="text-sm font-medium text-ink-muted">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
