"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { GlassBar, GlassButton } from "@/components/glass";
import { setIdentity, useIdentity } from "@/lib/identity";

// Top bar plus a guard that sends non-sponsors back to the role picker
export function SponsorBar() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "sponsor")) router.replace("/login");
  }, [me, router]);

  return (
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
  );
}
