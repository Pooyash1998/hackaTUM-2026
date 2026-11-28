import { useId } from "react";
import { cx } from "./glass/cx";

// Brand mark: two speech bubbles (young + elder), the shared space is a heart.
// Master file: docs/brand/mzee-mark.svg. Keep both in sync.
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  const a = `${id}a`;
  const b = `${id}b`;
  const r = `${id}r`;
  const l = `${id}l`;
  return (
    <svg
      viewBox="6 6 52 52"
      width={size}
      height={size}
      fill="none"
      aria-hidden
      className={cx("shrink-0", className)}
    >
      <defs>
        <linearGradient id={a} x1="10" y1="12" x2="34" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#C084FC" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
        <linearGradient id={b} x1="30" y1="12" x2="56" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4F46E5" />
          <stop offset="1" stopColor="#1E1B4B" />
        </linearGradient>
        <clipPath id={r}>
          <circle cx="40" cy="30" r="16" />
        </clipPath>
        <clipPath id={l}>
          <circle cx="24" cy="30" r="16" />
        </clipPath>
      </defs>
      <circle cx="40" cy="30" r="16" fill={`url(#${b})`} />
      <path d="M46.8 44.5Q51 49 56.5 50.5Q53 45 53.9 38Z" fill={`url(#${b})`} />
      <circle cx="24" cy="30" r="16" fill={`url(#${a})`} />
      <path d="M17.2 44.5Q13 49 7.5 50.5Q11 45 10.1 38Z" fill={`url(#${a})`} />
      <circle cx="24" cy="30" r="16" fill="#7C3AED" clipPath={`url(#${r})`} />
      <circle
        cx="40"
        cy="30"
        r="16"
        stroke="#FFFFFF"
        strokeOpacity="0.9"
        strokeWidth="1.2"
        clipPath={`url(#${l})`}
      />
      <path
        d="M32 38.2C27.1 35 25.9 32.4 25.9 30.4C25.9 28.4 27.4 26.9 29.2 26.9C30.4 26.9 31.4 27.6 32 28.6C32.6 27.6 33.6 26.9 34.8 26.9C36.6 26.9 38.1 28.4 38.1 30.4C38.1 32.4 36.9 35 32 38.2Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

// Mark + lowercase wordmark. Sizes: sm (bars), md (default), lg (landing).
export function Logo({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const mark = { sm: 24, md: 30, lg: 44 }[size];
  const text = { sm: "text-lg", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <span className={cx("inline-flex items-center gap-2", className)} aria-label="Mzee">
      <LogoMark size={mark} />
      <span className={cx(text, "font-semibold tracking-[-0.045em] text-ink")} aria-hidden>
        mzee
      </span>
    </span>
  );
}
