import type { HTMLAttributes } from "react";
import { cx } from "./cx";
import { GlassInnerScope } from "./GlassGroup";

type Props = HTMLAttributes<HTMLElement> & {
  // "tabs": bottom on mobile, under the top bar on desktop
  placement?: "top" | "bottom" | "tabs";
};

// Full-width bar with a hairline border. Height: 56px (h-14).
export function GlassBar({ placement = "top", className, children, ...rest }: Props) {
  const pos =
    placement === "top"
      ? "top-0 border-b"
      : placement === "bottom"
        ? "bottom-0 border-t pb-[env(safe-area-inset-bottom)]"
        : "bottom-0 border-t pb-[env(safe-area-inset-bottom)] md:top-14 md:bottom-auto md:border-t-0 md:border-b md:pb-0";
  return (
    <nav className={cx("glass-bar fixed inset-x-0 z-30 border-line", pos, className)} {...rest}>
      <div className="mx-auto flex h-14 max-w-xl items-center gap-1 px-3">
        <GlassInnerScope>{children}</GlassInnerScope>
      </div>
    </nav>
  );
}
