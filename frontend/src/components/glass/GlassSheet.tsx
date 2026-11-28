"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { GlassButton } from "./GlassButton";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

// Native <dialog>: dims the background, traps focus, closes on Escape.
export function GlassSheet({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const d = ref.current;
    if (!d || !open) return;
    if (!d.open) d.showModal();
    // also runs when the route is hidden, so the page never stays inert
    return () => d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="glass glass-sheet"
      aria-label={title}
      onClose={() => open && onClose()}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="flex max-h-[88dvh] flex-col gap-4 overflow-y-auto p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-current opacity-20 md:hidden" />
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{title}</h2>
          <GlassButton icon aria-label="Close" onClick={onClose}>
            <span aria-hidden className="text-xl leading-none">
              ×
            </span>
          </GlassButton>
        </div>
        {children}
      </div>
    </dialog>
  );
}
