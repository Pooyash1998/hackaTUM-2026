import { Suspense } from "react";
import { CoordinatorBars, IdentityGuard } from "./CoordinatorShell";

export default function CoordinatorLayout({ children }: LayoutProps<"/coordinator">) {
  return (
    <>
      <IdentityGuard />
      <Suspense fallback={null}>
        <CoordinatorBars />
      </Suspense>
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-24 pb-32 md:pt-40 md:pb-12">
        {children}
      </main>
    </>
  );
}
