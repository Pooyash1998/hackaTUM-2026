"use client";

import { createContext, useContext, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "./cx";

const InGroup = createContext(false);
export const useInGlassGroup = () => useContext(InGroup);

export function GlassInnerScope({ children }: { children: ReactNode }) {
  return <InGroup.Provider value={true}>{children}</InGroup.Provider>;
}

type Props = HTMLAttributes<HTMLDivElement> & { direction?: "row" | "column" };

// One glass shape; children render as inner glass (no second blur).
export function GlassGroup({ direction = "row", className, ...rest }: Props) {
  return (
    <InGroup.Provider value={true}>
      <div
        role="group"
        className={cx(
          "glass flex gap-1 rounded-full p-1",
          direction === "column" && "flex-col rounded-[var(--glass-radius)]",
          className,
        )}
        {...rest}
      />
    </InGroup.Provider>
  );
}
