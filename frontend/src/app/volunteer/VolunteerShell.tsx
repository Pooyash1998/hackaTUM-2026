"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AppShell, type NavItem } from "@/components/AppShell";
import { GlassButton } from "@/components/glass";
import { LineIcon, type LineIconName } from "@/components/LineIcon";
import { api, taskApi, type Wallet } from "@/lib/api";
import { setIdentity, useIdentity } from "@/lib/identity";
import { Face } from "./_tasks/Face";

// Send people without a volunteer identity back to the role picker
export function IdentityGuard() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "volunteer")) router.replace("/login");
  }, [me, router]);
  return null;
}

// Fired after claiming or starting a task so the shell refreshes its numbers
export const TASKS_CHANGED = "mzee:tasks-changed";

function useVolunteerNumbers() {
  const me = useIdentity();
  const meId = me?.role === "volunteer" ? me.id : undefined;
  const [upcoming, setUpcoming] = useState<number | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  useEffect(() => {
    if (meId === undefined) return;
    let live = true;
    const load = () => {
      taskApi
        .myTasks(meId)
        .then(
          (rows) =>
            live &&
            setUpcoming(
              rows.filter(
                (m) =>
                  m.status === "accepted" && (!m.session_status || m.session_status === "live"),
              ).length,
            ),
        )
        .catch(() => {});
      api
        .wallet(meId)
        .then((w) => live && setWallet(w))
        .catch(() => {});
    };
    load();
    window.addEventListener(TASKS_CHANGED, load);
    return () => {
      live = false;
      window.removeEventListener(TASKS_CHANGED, load);
    };
  }, [meId]);
  return { upcoming, wallet };
}

function WeeklyCredits({ wallet }: { wallet: Wallet | null }) {
  const cap = wallet?.weekly_cap ?? 100;
  const week = wallet?.earned_this_week ?? 0;
  return (
    <div className="flex flex-col gap-2 rounded-glass bg-brand-50 p-4">
      <p className="text-xs font-semibold tracking-wider text-ink-muted uppercase">This week</p>
      <p className="font-display text-xl font-semibold text-heading tabular-nums">
        {wallet ? week : "..."}{" "}
        <span className="text-sm font-medium text-ink-muted">/ {cap} credits</span>
      </p>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={cap}
        aria-valuenow={week}
        aria-label="Credits earned this week"
        className="h-1.5 w-full overflow-hidden rounded-full bg-brand-200"
      >
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${Math.min(100, (week / cap) * 100)}%` }}
        />
      </div>
    </div>
  );
}

// TODO: replace with components/AccountMenu once it lands on main
function Account() {
  const me = useIdentity();
  const router = useRouter();
  if (!me) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="flex items-center gap-2">
        <Face name={me.name} size="sm" />
        <span className="hidden text-sm font-semibold sm:inline">{me.name}</span>
      </span>
      <GlassButton
        onClick={() => {
          setIdentity(null);
          router.push("/");
        }}
      >
        Switch
      </GlassButton>
    </div>
  );
}

const icon = (name: LineIconName) => <LineIcon name={name} className="size-full" />;

export function VolunteerFrame({ children }: { children: ReactNode }) {
  const { upcoming, wallet } = useVolunteerNumbers();
  const nav: NavItem[] = [
    { href: "/volunteer", label: "Find tasks", icon: icon("search"), exact: true },
    {
      href: "/volunteer/tasks",
      label: "My tasks",
      icon: icon("clipboard"),
      badge: upcoming ? upcoming : undefined,
    },
    { href: "/volunteer/wallet", label: "Wallet", icon: icon("coins") },
    { href: "/volunteer/shop", label: "Rewards shop", icon: icon("gift") },
  ];
  return (
    <AppShell
      nav={nav}
      roleLabel="Volunteer"
      bareOn={["/volunteer/call"]}
      account={<Account />}
      sidebarFooter={<WeeklyCredits wallet={wallet} />}
    >
      <div className="flex flex-col gap-6">{children}</div>
    </AppShell>
  );
}
