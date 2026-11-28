import { SponsorBar } from "./SponsorShell";

export default function SponsorLayout({ children }: LayoutProps<"/sponsor">) {
  return (
    <>
      <SponsorBar />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pt-20 pb-12">{children}</main>
    </>
  );
}
