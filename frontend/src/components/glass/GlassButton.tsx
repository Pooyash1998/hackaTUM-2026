"use client";

import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./cx";
import { useInGlassGroup } from "./GlassGroup";
import { feedback } from "./useFeedback";

export type GlassButtonVariant = "glass" | "prominent" | "success" | "danger";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: GlassButtonVariant;
  size?: "md" | "lg";
  icon?: boolean;
  block?: boolean;
  href?: string;
  children: ReactNode;
};

export function GlassButton({
  variant = "glass",
  size = "md",
  icon = false,
  block = false,
  href,
  className,
  onClick,
  type = "button",
  children,
  ...rest
}: Props) {
  const inGroup = useInGlassGroup();
  const classes = cx(
    "glass glass--interactive inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap select-none",
    inGroup && variant === "glass" && "glass--inner",
    variant !== "glass" && `glass--${variant}`,
    icon
      ? size === "lg"
        ? "h-12 w-12"
        : "h-11 w-11"
      : size === "lg"
        ? "min-h-12 px-5 text-base"
        : "min-h-11 px-4 text-sm",
    block && "w-full",
    className,
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        aria-current={rest["aria-current"]}
        aria-label={rest["aria-label"]}
        onClick={() => feedback()}
      >
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      className={classes}
      onClick={(e) => {
        feedback();
        onClick?.(e);
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
