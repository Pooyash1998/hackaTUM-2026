"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/AppShell";
import { GlassButton } from "@/components/glass";
import { api, type Senior } from "@/lib/api";
import { setIdentity, useIdentity } from "@/lib/identity";
import { SeniorAvatar } from "./Avatar";
import { UiIcon } from "./icons";

const POLL_MS = 10000;
// ConfirmList fires this after approving or confirming so the badge updates at once
export const REFRESH_EVENT = "mzee:coordinator-refresh";

// Send people without a coordinator identity back to the role picker
export function IdentityGuard() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "coordinator")) router.replace("/login");
  }, [me, router]);
  return null;
}

function OrgCard({ org, seniors }: { org: string; seniors: Senior[] }) {
  const shown = seniors.slice(0, 5);
  return (
    <div className="flex flex-col gap-3 rounded-glass bg-brand-50 p-4">
      <div>
        <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">Your team</p>
        <p className="font-display leading-snug font-semibold text-heading">{org}</p>
      </div>
      {seniors.length > 0 && (
        <div className="flex items-center gap-2">
          <span className="flex -space-x-2">
            {shown.map((s) => (
              <SeniorAvatar key={s.id} id={s.id} name={s.first_name} size="sm" ring />
            ))}
          </span>
          <span className="text-sm text-ink-muted tabular-nums">
            {seniors.length} {seniors.length === 1 ? "senior" : "seniors"}
          </span>
        </div>
      )}
    </div>
  );
}

export function CoordinatorShell({ children }: { children: ReactNode }) {
  const me = useIdentity();
  const router = useRouter();
  const [count, setCount] = useState<number | null>(null);
  const [org, setOrg] = useState<string | null>(null);
  const [seniors, setSeniors] = useState<Senior[]>([]);

  const meId = me?.role === "coordinator" ? me.id : undefined;
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    api
      .coordinator(meId)
      .then((c) => live && setOrg(c.organisation))
      .catch(() => {});
    api
      .seniors(meId)
      .then((rows) => live && setSeniors(rows))
      .catch(() => {});
    const load = () => {
      if (document.hidden) return;
      Promise.all([api.pendingSessions(meId), api.approvals(meId).catch(() => [])])
        .then(([s, a]) => live && setCount(s.length + a.length))
        .catch(() => {});
    };
    load();
    const t = setInterval(load, POLL_MS);
    window.addEventListener(REFRESH_EVENT, load);
    document.addEventListener("visibilitychange", load);
    return () => {
      live = false;
      clearInterval(t);
      window.removeEventListener(REFRESH_EVENT, load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [meId]);

  const nav: NavItem[] = [
    {
      href: "/coordinator",
      label: "Overview",
      exact: true,
      icon: <UiIcon name="checkCircle" className="size-full" />,
      badge: count ? count : undefined,
    },
    {
      href: "/coordinator/requests",
      label: "Post a task",
      icon: <UiIcon name="plus" className="size-full" />,
    },
    {
      href: "/coordinator/seniors",
      label: "Seniors",
      icon: <UiIcon name="users" className="size-full" />,
    },
  ];

  return (
    <AppShell
      nav={nav}
      roleLabel="Coordinator"
      sidebarFooter={org ? <OrgCard org={org} seniors={seniors} /> : null}
      account={
        // TODO: replace with <AccountMenu /> from components/AccountMenu.tsx once it lands
        <GlassButton
          onClick={() => {
            setIdentity(null);
            router.push("/");
          }}
        >
          Switch
        </GlassButton>
      }
    >
      {children}
    </AppShell>
  );
}
