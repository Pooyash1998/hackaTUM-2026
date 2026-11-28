"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cx } from "./glass/cx";

export type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  // match the href exactly (for index routes like /volunteer)
  exact?: boolean;
  badge?: string | number;
};

function isActive(pathname: string, item: NavItem) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

export function ShellNav({
  items,
  variant,
  bareOn,
}: {
  items: NavItem[];
  variant: "sidebar" | "tabs";
  bareOn: string[];
}) {
  const pathname = usePathname();
  if (variant === "tabs" && bareOn.some((p) => pathname.startsWith(p))) return null;

  if (variant === "sidebar") {
    return (
      <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex h-11 items-center gap-3 rounded-full px-4 text-[15px] font-semibold transition-colors",
                active ? "bg-brand-50 text-brand" : "text-ink-muted hover:bg-subtle hover:text-ink",
              )}
            >
              <span className="size-5 shrink-0">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {item.badge !== undefined && (
                <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white tabular-nums">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Main"
      className="glass-bar fixed inset-x-0 bottom-0 z-30 border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden"
    >
      <div className="mx-auto flex h-16 max-w-xl items-stretch">
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cx(
                "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold",
                active ? "text-brand" : "text-ink-muted",
              )}
            >
              <span className="size-6">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
