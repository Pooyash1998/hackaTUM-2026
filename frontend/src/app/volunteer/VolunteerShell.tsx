"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { GlassBar, GlassButton } from "@/components/glass";
import { setIdentity, useIdentity } from "@/lib/identity";

const TABS = [
  { href: "/volunteer", label: "Inbox" },
  { href: "/volunteer/wallet", label: "Wallet" },
  { href: "/volunteer/shop", label: "Shop" },
];

// Send people without a volunteer identity back to the role picker
export function IdentityGuard() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "volunteer")) router.replace("/");
  }, [me, router]);
  return null;
}

// Top bar and tab bar. The call screen brings its own bars.
export function VolunteerBars() {
  const pathname = usePathname();
  const router = useRouter();
  const me = useIdentity();
  if (pathname.startsWith("/volunteer/call")) return null;

  return (
    <>
      <GlassBar placement="top">
        <span className="truncate px-4 font-semibold">{me ? `Hi, ${me.name}` : "Hi"}</span>
        <div className="ml-auto">
          <GlassButton
            onClick={() => {
              setIdentity(null);
              router.push("/");
            }}
          >
            Switch
          </GlassButton>
        </div>
      </GlassBar>

      <GlassBar placement="tabs" aria-label="Volunteer" className="md:top-20!">
        {TABS.map((t) => (
          <GlassButton
            key={t.href}
            href={t.href}
            aria-current={pathname === t.href ? "page" : undefined}
            className="flex-1"
          >
            {t.label}
          </GlassButton>
        ))}
      </GlassBar>
    </>
  );
}
