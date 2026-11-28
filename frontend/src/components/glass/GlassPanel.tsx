import type { HTMLAttributes } from "react";
import { cx } from "./cx";

type Props = HTMLAttributes<HTMLDivElement> & {
  // brand: violet color block, dark: deep violet block, lavender: soft block, inner: flat
  variant?: "default" | "inner" | "brand" | "dark" | "lavender";
};

export function GlassPanel({ variant = "default", className, ...rest }: Props) {
  return (
    <div
      className={cx(
        variant === "default" && "surface",
        variant === "inner" && "glass glass--inner",
        variant === "brand" && "panel-brand",
        variant === "dark" && "panel-brand panel-dark",
        variant === "lavender" && "panel-brand panel-lavender",
        "p-5",
        className,
      )}
      {...rest}
    />
  );
}
