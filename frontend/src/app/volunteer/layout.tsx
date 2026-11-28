import { Suspense } from "react";
import { IdentityGuard, VolunteerBars } from "./VolunteerShell";

export default function VolunteerLayout({ children }: LayoutProps<"/volunteer">) {
  return (
    <>
      <IdentityGuard />
      {/* usePathname suspends on the dynamic call route */}
      <Suspense fallback={null}>
        <VolunteerBars />
      </Suspense>
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-24 pb-32 md:pt-40 md:pb-12">
        {children}
      </main>
    </>
  );
}
