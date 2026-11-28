"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useIdentity } from "@/lib/identity";

// Sends people without a sponsor identity to the login page
export function SponsorGuard() {
  const me = useIdentity();
  const router = useRouter();
  useEffect(() => {
    if (me === null || (me && me.role !== "sponsor")) router.replace("/login");
  }, [me, router]);
  return null;
}
