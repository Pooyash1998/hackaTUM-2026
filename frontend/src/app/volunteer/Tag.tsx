import type { ReactNode } from "react";

// Lavender capsule tag for content cards
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full bg-brand-50 px-3 text-sm font-semibold text-brand-dark">
      {children}
    </span>
  );
}
