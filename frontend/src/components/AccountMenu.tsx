"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { api } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/auth";
import { emailFor, setIdentity, useIdentity } from "@/lib/identity";
import { Avatar } from "./Avatar";
import { LineIcon, type LineIconName } from "./LineIcon";
import { GlassButton } from "./glass";
import { cx } from "./glass/cx";

function Item({
  icon,
  label,
  onClick,
  soon,
  danger,
}: {
  icon: LineIconName;
  label: string;
  onClick?: () => void;
  soon?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      disabled={soon}
      className={cx(
        "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] font-medium transition-colors",
        soon ? "cursor-default text-ink-muted" : "hover:bg-brand-50",
        danger && "text-danger hover:bg-danger-bg",
      )}
    >
      <LineIcon name={icon} className="size-5 shrink-0" />
      <span className="flex-1">{label}</span>
      {soon && (
        <span className="rounded-full bg-subtle px-2 py-0.5 text-[11px] font-semibold">Soon</span>
      )}
    </button>
  );
}

// Avatar button for top bars with the account dropdown. No props needed.
export function AccountMenu() {
  const me = useIdentity();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [verified, setVerified] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const vid = me?.role === "volunteer" ? me.id : undefined;
  useEffect(() => {
    if (vid === undefined) return;
    let live = true;
    api
      .volunteer(vid)
      .then((v) => live && setVerified(v.verified))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [vid]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (me === undefined) return <span className="size-10" />;
  if (me === null) {
    return (
      <GlassButton href="/login" className="min-h-10!">
        Log in
      </GlassButton>
    );
  }

  const email = me.email ?? emailFor(me.name);
  const go = (href: string, clear = false) => {
    setOpen(false);
    if (clear) setIdentity(null);
    router.push(href);
  };

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-11 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 transition-colors hover:bg-brand-50"
      >
        <Avatar id={me.id} name={me.name} role={me.role} size="md" />
        <span className="hidden max-w-40 flex-col items-start leading-tight sm:flex">
          <span className="truncate text-sm font-semibold text-heading">{me.name}</span>
          <span className="text-xs text-ink-muted">{ROLE_LABEL[me.role]}</span>
        </span>
        <svg
          viewBox="0 0 24 24"
          className={cx("size-4 text-ink-muted transition-transform", open && "rotate-180")}
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Account"
          className="absolute top-full right-0 z-50 mt-2 w-80 origin-top-right rounded-[20px] border border-line bg-white p-2 shadow-[var(--shadow-pop)] max-sm:fixed max-sm:inset-x-3 max-sm:top-16 max-sm:mt-0 max-sm:w-auto"
        >
          <div className="flex items-center gap-3 rounded-2xl bg-brand-50 p-3">
            <Avatar
              id={me.id}
              name={me.name}
              role={me.role}
              size="lg"
              ring
              badge={verified ? "verified" : undefined}
            />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="truncate font-display text-lg leading-tight font-semibold text-heading">
                {me.name}
              </p>
              <p className="truncate text-sm text-ink-muted">{email}</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
                  {ROLE_LABEL[me.role]}
                </span>
                {verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-success-bg px-2 py-0.5 text-[11px] font-semibold text-success">
                    <LineIcon name="check" className="size-3" strokeWidth={2.5} />
                    Verified
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-col py-1">
            <Item icon="user" label="Profile" soon />
            <Item icon="settings" label="Settings" soon />
          </div>
          <div className="flex flex-col border-t border-line pt-1">
            <Item icon="switch" label="Switch account" onClick={() => go("/login")} />
            <Item icon="logOut" label="Sign out" danger onClick={() => go("/", true)} />
          </div>
        </div>
      )}
    </div>
  );
}
