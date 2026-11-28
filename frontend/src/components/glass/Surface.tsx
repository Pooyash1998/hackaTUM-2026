import type { HTMLAttributes } from "react";
import { cx } from "./cx";

// Content card. strong = crisp dark outline (job-card look).
export function Surface({
  strong = false,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { strong?: boolean }) {
  return <div className={cx("surface p-4", strong && "surface--strong", className)} {...rest} />;
}
