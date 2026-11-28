"use client";

import Link from "next/link";
import { AccountMenu } from "@/components/AccountMenu";
import { GlassButton } from "@/components/glass";
import { Logo } from "@/components/Logo";
import { useIdentity } from "@/lib/identity";

const LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#who", label: "Who it's for" },
  { href: "#impact", label: "Impact" },
];

export function LandingNav() {
  const me = useIdentity();
  return (
    <header className="glass-bar sticky top-0 z-40 border-b border-line">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-6">
        <Link href="/" aria-label="Mzee home">
          <Logo size="md" />
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3 py-2 text-[15px] font-medium text-ink-muted transition-colors hover:bg-brand-50 hover:text-brand"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {me ? (
            <>
              <AccountMenu />
              <GlassButton variant="prominent" href={`/${me.role}`}>
                Open app
              </GlassButton>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-[15px] font-semibold text-heading hover:text-brand"
              >
                Log in
              </Link>
              <GlassButton variant="prominent" href="/signup">
                Get started
              </GlassButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
