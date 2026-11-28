import type { Metadata } from "next";
import { GlassButton, Surface } from "@/components/glass";
import { LineIcon } from "@/components/LineIcon";

export const metadata: Metadata = { title: "Reports" };

const INCLUDES = [
  "Hours of company and seniors reached, by city",
  "Credits funded and rewards redeemed",
  "Quotes from seniors and care homes",
];

export default function SponsorReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-4xl tracking-tight">Reports</h1>
        <p className="max-w-xl text-ink-muted">Monthly impact reports for your CSR team.</p>
      </header>
      <Surface className="flex flex-col items-center gap-5 px-6 py-12 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand">
          <LineIcon name="fileText" className="size-8" />
        </span>
        <div className="flex max-w-md flex-col gap-2">
          <h2 className="text-2xl">Your first report arrives on 1 December</h2>
          <p className="text-ink-muted">
            We put together a short PDF every month that you can share with your team.
          </p>
        </div>
        <ul className="flex flex-col gap-2 text-left text-sm">
          {INCLUDES.map((x) => (
            <li key={x} className="flex items-center gap-2">
              <span className="flex size-5 items-center justify-center rounded-full bg-success-bg text-success">
                <LineIcon name="check" className="size-3" strokeWidth={2.5} />
              </span>
              {x}
            </li>
          ))}
        </ul>
        <GlassButton disabled>Download sample (soon)</GlassButton>
      </Surface>
    </div>
  );
}
