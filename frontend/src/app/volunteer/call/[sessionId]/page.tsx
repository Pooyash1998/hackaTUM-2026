import { Suspense } from "react";
import { CallScreen } from "./CallScreen";

export default function CallPage() {
  return (
    <Suspense fallback={<p className="px-1 text-ink-muted">Loading call...</p>}>
      <CallScreen />
    </Suspense>
  );
}
