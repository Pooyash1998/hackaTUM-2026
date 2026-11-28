import Link from "next/link";
import { Logo } from "@/components/Logo";
import { RolePicker } from "./RolePicker";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-4 pt-5 pb-10 md:pt-8">
      <header className="flex h-12 items-center justify-between">
        <Logo size="lg" />
        <Link
          href="/styleguide"
          className="rounded-control px-2 py-1 text-sm text-ink-muted hover:text-ink"
        >
          Styleguide
        </Link>
      </header>

      <section className="flex flex-1 flex-col justify-center gap-10 py-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-5xl font-semibold tracking-tighter md:text-6xl">Gen Z, meet Mzee.</h1>
          <p className="max-w-md text-lg text-pretty text-ink-muted">
            Young volunteers keep lonely seniors company in a shared language, and earn learning
            tools paid for by sponsors.
          </p>
        </div>
        <div className="flex flex-col gap-3">
          <p className="text-sm text-ink-muted">Continue as</p>
          <RolePicker />
        </div>
      </section>
    </main>
  );
}
