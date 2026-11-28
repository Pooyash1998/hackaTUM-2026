"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SeniorAvatar } from "@/components/Avatar";
import { GlassButton, Surface } from "@/components/glass";
import { LineIcon } from "@/components/LineIcon";
import { api, type CallSession } from "@/lib/api";
import { useIdentity } from "@/lib/identity";
import { CALL_CREDITS, formatClock, plainError } from "../../format";

function jitsiSrc(url: string, name: string) {
  const hash = [
    "config.prejoinPageEnabled=false",
    "config.disableDeepLinking=true",
    `userInfo.displayName=${encodeURIComponent(JSON.stringify(name))}`,
  ].join("&");
  return `${url}#${hash}`;
}

const toMinutes = (seconds: number) => Math.max(1, Math.round(seconds / 60));

export function CallScreen() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const id = Number(sessionId);
  const me = useIdentity();
  const [session, setSession] = useState<CallSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [endedMin, setEndedMin] = useState<number | null>(null);
  const [ending, setEnding] = useState(false);
  const frameBox = useRef<HTMLDivElement>(null);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    let live = true;
    setError(null);
    api
      .session(id)
      .then((s) => {
        if (!live) return;
        setSession(s);
        if (s.ended_at) setEndedMin(toMinutes(s.duration_seconds ?? 0));
      })
      .catch((e) => live && setError(plainError(e)));
    return () => {
      live = false;
    };
  }, [id]);

  const inCall = session !== null && endedMin === null;
  const url = session?.jitsi_url;
  const name = me?.name ?? "Volunteer";

  // Iframe lives only while this effect runs, so hiding the route leaves the call
  useEffect(() => {
    const box = frameBox.current;
    if (!inCall || !url || !box) return;
    const frame = document.createElement("iframe");
    frame.src = jitsiSrc(url, name);
    frame.allow = "camera; microphone; fullscreen; display-capture; autoplay";
    frame.title = "Video call";
    frame.className = "absolute inset-0 h-full w-full border-0";
    box.appendChild(frame);
    return () => {
      frame.src = "about:blank";
      frame.remove();
    };
  }, [inCall, url, name]);

  useEffect(() => {
    if (!inCall) return;
    startedAt.current ??= Date.now();
    const tick = () => setElapsed(Math.floor((Date.now() - startedAt.current!) / 1000));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [inCall]);

  async function end() {
    setEnding(true);
    setError(null);
    try {
      const s = await api.endSession(id);
      setEndedMin(toMinutes(s.duration_seconds ?? elapsed));
    } catch (e) {
      setError(plainError(e));
    } finally {
      setEnding(false);
    }
  }

  const senior = session?.senior_first_name ?? "your senior";
  const seniorId = (session as (CallSession & { senior_id?: number }) | null)?.senior_id ?? id;

  if (endedMin !== null) {
    return (
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6 pt-4 md:pt-10">
        <Surface className="relative flex flex-col items-center gap-5 overflow-hidden px-6 py-10 text-center">
          <span className="deco-plus top-8 left-10 text-brand" />
          <span className="deco-plus top-14 right-12 scale-75 text-brand" />
          <div className="relative">
            <SeniorAvatar id={seniorId} name={senior} size="xl" />
            <span className="absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full bg-success text-white ring-4 ring-white">
              <LineIcon name="check" className="size-4" strokeWidth={2.5} />
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl tracking-tight">Thank you</h1>
            <p className="text-lg text-ink-muted">
              You spent {endedMin} min with {senior}.
            </p>
          </div>
          <div className="flex w-full items-center gap-3 rounded-2xl bg-brand-50 p-4 text-left">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
              <LineIcon name="coins" className="size-5" />
            </span>
            <p className="text-sm text-heading">
              When {senior}&apos;s care home confirms the call,{" "}
              <span className="font-semibold">{CALL_CREDITS} credits</span> land in your wallet.
            </p>
          </div>
          <GlassButton variant="prominent" size="lg" block href="/volunteer/tasks">
            Back to my tasks
          </GlassButton>
        </Surface>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="mx-auto w-full max-w-lg pt-4 md:pt-10">
        <Surface className="flex flex-col items-center gap-4 px-6 py-10 text-center">
          {error ? (
            <>
              <span className="flex size-14 items-center justify-center rounded-full bg-danger-bg text-danger">
                <LineIcon name="phoneOff" className="size-7" />
              </span>
              <p className="font-display text-xl font-semibold text-heading">
                Could not open this call
              </p>
              <p className="text-ink-muted">{error}</p>
              <GlassButton href="/volunteer/tasks">Back to my tasks</GlassButton>
            </>
          ) : (
            <p className="text-ink-muted">Connecting...</p>
          )}
        </Surface>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-brand-dark text-white">
      <span className="deco-plus top-24 left-8 text-white" />
      <span className="deco-plus right-10 bottom-32 scale-125 text-white" />

      <header className="relative z-10 mx-auto flex h-20 w-full max-w-6xl items-center gap-3 px-4 md:px-6">
        <SeniorAvatar
          id={seniorId}
          name={senior}
          size="md"
          className="[&_img]:ring-2 [&_img]:ring-white/30"
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-display text-lg leading-tight font-semibold">
            Call with {senior}
          </span>
          <span className="text-sm text-white/70">Mzee video call</span>
        </div>
        <span
          className="ml-auto inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 font-semibold tabular-nums"
          aria-live="off"
          aria-label="Call time"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger opacity-75 motion-reduce:hidden" />
            <span className="relative inline-flex size-2 rounded-full bg-danger" />
          </span>
          {formatClock(elapsed)}
        </span>
      </header>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 px-3 md:px-6">
        <div
          ref={frameBox}
          className="relative flex flex-1 items-center justify-center overflow-hidden rounded-[28px] border border-white/10 bg-black/40 shadow-[var(--shadow-pop)]"
        >
          {!url && (
            <div className="flex flex-col items-center gap-3 p-6 text-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-white/10">
                <LineIcon name="mapPin" className="size-7" />
              </span>
              <p className="max-w-xs text-white/85">
                This one is a visit, so there is no video call. End it when you leave.
              </p>
            </div>
          )}
        </div>
      </div>

      <footer className="relative z-10 flex flex-col items-center gap-2 px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        {error && (
          <p role="alert" className="rounded-full bg-danger-bg px-4 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <GlassButton
          variant="danger"
          size="lg"
          disabled={ending}
          onClick={end}
          className="min-w-52 shadow-[0_12px_30px_-10px_rgba(192,20,60,0.8)]"
        >
          <LineIcon name="phoneOff" className="size-5" />
          {ending ? "Ending..." : "End call"}
        </GlassButton>
      </footer>
    </div>
  );
}
