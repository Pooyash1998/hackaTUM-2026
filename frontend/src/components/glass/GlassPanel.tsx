import type { HTMLAttributes } from "react";
import { cx } from "./cx";

type Props = HTMLAttributes<HTMLDivElement> & { variant?: "default" | "inner" };

export function GlassPanel({ variant = "default", className, ...rest }: Props) {
  return (
    <div
      className={cx("glass", variant === "inner" && "glass--inner", "p-4", className)}
      {...rest}
    />
  );
}
