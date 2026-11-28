import type { ReactNode } from "react";

// Solid capsule tag for content cards (not glass, so it can sit on a Surface)
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex min-h-7 items-center rounded-full border border-[var(--surface-border)] bg-[var(--surface-border)] px-3 text-sm font-medium">
      {children}
    </span>
  );
}
