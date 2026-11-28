"use client";

import { useSyncExternalStore } from "react";

export type Role = "volunteer" | "coordinator" | "sponsor";
export type Identity = { role: Role; id: number; name: string };

const KEY = "mzee.identity";
const listeners = new Set<() => void>();
let cached: { raw: string | null; value: Identity | null } = { raw: null, value: null };

function read(): Identity | null {
  const raw = localStorage.getItem(KEY);
  if (raw !== cached.raw) {
    let value: Identity | null = null;
    try {
      value = raw ? (JSON.parse(raw) as Identity) : null;
    } catch {}
    cached = { raw, value };
  }
  return cached.value;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function setIdentity(identity: Identity | null) {
  if (identity) localStorage.setItem(KEY, JSON.stringify(identity));
  else localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}

// undefined while hydrating, null when nobody is picked
export function useIdentity(): Identity | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined);
}
