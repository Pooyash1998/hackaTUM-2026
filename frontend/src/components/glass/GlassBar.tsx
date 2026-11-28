import type { HTMLAttributes } from "react";
import { cx } from "./cx";
import { GlassInnerScope } from "./GlassGroup";

type Props = HTMLAttributes<HTMLElement> & {
  // "tabs": bottom on mobile, top on desktop
  placement?: "top" | "bottom" | "tabs";
};

export function GlassBar({ placement = "top", className, children, ...rest }: Props) {
  const pos =
    placement === "top"
      ? "top-3"
      : placement === "bottom"
        ? "bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
        : "bottom-[max(0.75rem,env(safe-area-inset-bottom))] md:top-3 md:bottom-auto";
  return (
    <nav
      className={cx(
        "fixed inset-x-3 z-30 mx-auto flex max-w-xl items-center gap-2 rounded-full p-1.5",
        "glass",
        pos,
        className,
      )}
      {...rest}
    >
      <GlassInnerScope>{children}</GlassInnerScope>
    </nav>
  );
}
