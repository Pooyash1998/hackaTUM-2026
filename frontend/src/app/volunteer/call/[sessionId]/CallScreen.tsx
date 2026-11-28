"use client";

import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GlassBar, GlassButton, Surface } from "@/components/glass";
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
    frame.className = "h-full w-full border-0";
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

  if (endedMin !== null) {
    return (
      <Surface className="mt-8 flex flex-col gap-4 py-8 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Thank you</h1>
        <p className="text-lg">
          Call ended after {endedMin} min. When {senior}&apos;s coordinator confirms, {CALL_CREDITS}{" "}
          credits land in your wallet.
        </p>
        <GlassButton variant="prominent" size="lg" block href="/volunteer">
          Back to inbox
        </GlassButton>
      </Surface>
    );
  }

  if (!session) {
    return (
      <Surface className="mt-8 flex flex-col gap-3">
        {error ? (
          <>
            <p className="font-semibold">Could not open this call.</p>
            <p className="text-ink-muted">{error}</p>
            <GlassButton block href="/volunteer">
              Back to inbox
            </GlassButton>
          </>
        ) : (
          <p className="text-ink-muted">Loading call...</p>
        )}
      </Surface>
    );
  }

  return (
    <div className="fixed inset-0 z-20">
      <GlassBar placement="top">
        <span className="truncate px-4 font-semibold">Call with {senior}</span>
        <span
          className="ml-auto px-4 font-semibold tabular-nums"
          aria-live="off"
          aria-label="Call time"
        >
          {formatClock(elapsed)}
        </span>
      </GlassBar>

      <div
        ref={frameBox}
        className="absolute inset-x-3 top-20 bottom-28 mx-auto flex max-w-5xl items-center justify-center overflow-hidden rounded-[var(--glass-radius)] bg-black"
      >
        {!url && (
          <p className="p-6 text-center text-white">
            This one is a visit, so there is no video call.
          </p>
        )}
      </div>

      <div className="fixed inset-x-3 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto flex max-w-xl flex-col gap-2">
        {error && <p className="surface px-4 py-2 text-center">{error}</p>}
        <GlassButton variant="danger" size="lg" block disabled={ending} onClick={end}>
          {ending ? "Ending..." : "End call"}
        </GlassButton>
      </div>
    </div>
  );
}
