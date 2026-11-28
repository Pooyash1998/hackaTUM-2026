import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Logo } from "./Logo";
import { ShellNav, type NavItem } from "./ShellNav";

export type { NavItem };

type Props = {
  nav: NavItem[];
  // right side of the top bar (account menu)
  account?: ReactNode;
  // extra block at the bottom of the desktop sidebar (e.g. weekly credits)
  sidebarFooter?: ReactNode;
  // label under the logo in the sidebar, e.g. "Volunteer"
  roleLabel?: string;
  // pathname prefixes that render full-bleed without shell chrome (e.g. the call screen)
  bareOn?: string[];
  children: ReactNode;
};

// Web app layout: fixed sidebar on desktop (lg+), top bar + bottom tabs on mobile.
export function AppShell({ nav, account, sidebarFooter, roleLabel, bareOn = [], children }: Props) {
  return (
    <div className="min-h-dvh bg-canvas">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 lg:flex print:hidden!">
        <Link href="/" className="flex items-center gap-2 px-2">
          <Logo size="md" />
        </Link>
        {roleLabel && (
          <span className="mt-2 ml-2 self-start rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand">
            {roleLabel}
          </span>
        )}
        <Suspense fallback={null}>
          <ShellNav items={nav} variant="sidebar" bareOn={bareOn} />
        </Suspense>
        <div className="mt-auto flex flex-col gap-3">{sidebarFooter}</div>
      </aside>

      {/* top bar: mobile shows logo, desktop shows only the account area */}
      <header className="glass-bar sticky top-0 z-20 border-b border-line lg:ml-64 print:hidden">
        <div className="flex h-16 items-center gap-3 px-4 lg:px-8">
          <Link href="/" className="lg:hidden">
            <Logo size="sm" />
          </Link>
          <div className="ml-auto flex items-center gap-2">{account}</div>
        </div>
      </header>

      <main className="px-4 pt-5 pb-28 lg:ml-64 lg:px-8 lg:pt-8 lg:pb-12 print:m-0 print:p-0">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>

      {/* mobile bottom tabs */}
      <Suspense fallback={null}>
        <ShellNav items={nav} variant="tabs" bareOn={bareOn} />
      </Suspense>
    </div>
  );
}
