import { CoordinatorShell, IdentityGuard } from "./CoordinatorShell";

export default function CoordinatorLayout({ children }: LayoutProps<"/coordinator">) {
  return (
    <>
      <IdentityGuard />
      <CoordinatorShell>{children}</CoordinatorShell>
    </>
  );
}
