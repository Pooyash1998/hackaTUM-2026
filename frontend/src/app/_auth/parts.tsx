"use client";

import Link from "next/link";
import type { InputHTMLAttributes, ReactNode, Ref } from "react";
import { Avatar, SeniorAvatar } from "@/components/Avatar";
import { cx } from "@/components/glass/cx";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { Logo } from "@/components/Logo";

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cx("animate-spin", className)} fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

// Generic monochrome provider glyphs
export function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
      <path
        d="M20.5 12.2c0-.6-.06-1.2-.16-1.7H12v3.3h4.8a4.1 4.1 0 0 1-1.78 2.7v2.2h2.88c1.68-1.55 2.6-3.84 2.6-6.5Z"
        fill="currentColor"
      />
      <path
        d="M12 21c2.4 0 4.42-.8 5.9-2.15l-2.88-2.23c-.8.54-1.82.86-3.02.86-2.32 0-4.29-1.57-4.99-3.68H4.04v2.3A8.9 8.9 0 0 0 12 21Z"
        fill="currentColor"
        fillOpacity="0.75"
      />
      <path
        d="M7.01 13.8a5.4 5.4 0 0 1 0-3.6V7.9H4.04a8.9 8.9 0 0 0 0 8.2l2.97-2.3Z"
        fill="currentColor"
        fillOpacity="0.55"
      />
      <path
        d="M12 6.52c1.3 0 2.48.45 3.4 1.33l2.56-2.56A8.6 8.6 0 0 0 12 3a8.9 8.9 0 0 0-7.96 4.9l2.97 2.3C7.71 8.09 9.68 6.52 12 6.52Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function AppleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      <path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5a4.3 4.3 0 0 0-3.4-1.8c-1.4-.2-2.8.8-3.5.8-.7 0-1.8-.8-3-.8a4.5 4.5 0 0 0-3.8 2.3c-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7c1.3 0 2-1.1 2.8-2.3.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.7Z" />
      <path d="M14.2 5.8c.6-.8 1.1-1.8 1-2.8-.9 0-2 .6-2.6 1.4-.6.6-1.1 1.7-1 2.7 1 .1 2-.5 2.6-1.3Z" />
    </svg>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  icon?: LineIconName;
  error?: string | null;
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

// Rounded-full input with a lavender focus ring
export function Field({ label, icon, error, trailing, id, className, ...rest }: FieldProps) {
  const fid = id ?? `f-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={fid} className="px-1 text-sm font-semibold text-heading">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <LineIcon
            name={icon}
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-ink-muted"
          />
        )}
        <input
          id={fid}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fid}-err` : undefined}
          className={cx(
            "h-12 w-full rounded-full border-[1.5px] bg-white text-base text-ink transition-shadow outline-none placeholder:text-ink-muted/70",
            "focus:border-brand focus:ring-4 focus:ring-brand-100",
            error ? "border-danger" : "border-line",
            icon ? "pl-11" : "pl-5",
            trailing ? "pr-12" : "pr-5",
          )}
          {...rest}
        />
        {trailing && <div className="absolute top-1/2 right-1.5 -translate-y-1/2">{trailing}</div>}
      </div>
      {error && (
        <p id={`${fid}-err`} role="alert" className="px-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

const CROWD = ["Lukas", "Brian", "Aylin", "Faith", "Omar"];

// Left violet panel on desktop auth screens
export function AuthAside({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <aside className="panel-brand sticky top-3 m-3 hidden h-[calc(100dvh-1.5rem)] min-h-[600px] flex-col justify-between gap-8 p-10 lg:flex xl:p-12">
      <span className="deco-plus top-28 right-24 text-white" />
      <span className="deco-plus right-1/3 bottom-40 scale-150 text-white" />
      <Link
        href="/"
        className="relative z-10 self-start rounded-full bg-white px-4 py-2 shadow-sm"
        aria-label="Mzee home"
      >
        <Logo size="md" />
      </Link>
      <div className="relative z-10 flex max-w-lg flex-col gap-8">
        <h2 className="font-display text-[44px] leading-[1.02] font-semibold tracking-tight text-white! xl:text-[52px]">
          {title}
        </h2>
        {children}
      </div>
      <div className="relative z-10 flex items-center gap-3">
        <div className="flex -space-x-2">
          {CROWD.map((n, i) => (
            <Avatar
              key={n}
              id={i + 2}
              name={n}
              size="md"
              className="[&_img]:ring-2 [&_img]:ring-brand"
            />
          ))}
        </div>
        <p className="text-sm text-white/85">
          <span className="font-semibold text-white">150 volunteers</span> are making someone&apos;s
          week
        </p>
      </div>
    </aside>
  );
}

export function GraceQuote() {
  return (
    <figure className="flex flex-col gap-5 rounded-[24px] bg-white/12 p-6 backdrop-blur-sm">
      <blockquote className="font-display text-2xl leading-snug text-white">
        &ldquo;Amani calls every Thursday. We talk about football and she tells me about Munich. I
        look forward to it all week.&rdquo;
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <div className="flex -space-x-3">
          <SeniorAvatar
            id={1}
            name="Grace"
            size="lg"
            className="[&_img]:ring-3 [&_img]:ring-brand"
          />
          <Avatar id={1} name="Amani" size="lg" className="[&_img]:ring-3 [&_img]:ring-brand" />
        </div>
        <div className="flex flex-col">
          <span className="font-semibold text-white">Grace, 79, Nairobi</span>
          <span className="text-sm text-white/75">Matched with Amani, 20, Munich</span>
        </div>
      </figcaption>
    </figure>
  );
}

// Mobile top row on auth screens
export function AuthTopRow({ children }: { children?: ReactNode }) {
  return (
    <div className="flex h-16 items-center justify-between lg:hidden">
      <Link href="/" aria-label="Mzee home">
        <Logo size="md" />
      </Link>
      {children}
    </div>
  );
}
