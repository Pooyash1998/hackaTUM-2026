import type { HTMLAttributes } from "react";
import { cx } from "./cx";

// Solid content card (lists, text). Not glass.
export function Surface({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx("surface p-4", className)} {...rest} />;
}
