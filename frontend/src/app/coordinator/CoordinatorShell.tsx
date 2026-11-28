"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { GlassBar, GlassButton } from "@/components/glass";
import { setIdentity, useIdentity } from "@/lib/identity";

const TABS = [
  { href: "/coordinator/requests", label: "Requests" },
  { href: "/coordinator", label: "Confirm" },
  { href: "/coordinator/seniors", label: "Seniors" },
];

// Send people without a coordinator identity back to the role picker
export function IdentityGuard() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "coordinator")) router.replace("/");
  }, [me, router]);
  return null;
}

export function CoordinatorBars() {
  const pathname = usePathname();
  const router = useRouter();
  const me = useIdentity();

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

      <GlassBar placement="tabs" aria-label="Coordinator" className="md:top-20!">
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
