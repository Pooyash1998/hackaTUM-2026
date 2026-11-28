"use client";

import type { ReactNode } from "react";
import { cx } from "./cx";
import { useInGlassGroup } from "./GlassGroup";
import { feedback } from "./useFeedback";

type Props = {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
};

// Capsule chip. Static tag without onClick, toggle button with it.
export function GlassPill({ children, selected = false, onClick, className }: Props) {
  const inGroup = useInGlassGroup();
  const classes = cx(
    "glass inline-flex items-center rounded-full px-3 text-sm font-medium",
    inGroup && !selected && "glass--inner",
    selected && "glass--prominent",
    onClick ? "glass--interactive min-h-11 px-4" : "min-h-8",
    className,
  );
  if (!onClick) return <span className={classes}>{children}</span>;
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={classes}
      onClick={() => {
        feedback();
        onClick();
      }}
    >
      {children}
    </button>
  );
}
