import Link from "next/link";
import { RolePicker } from "./RolePicker";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-8 px-5 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm font-semibold tracking-wide text-ink-muted uppercase">Mzee</p>
        <h1 className="text-4xl font-bold tracking-tight">Gen Z, meet Mzee.</h1>
        <p className="text-lg text-ink-muted">Who are you today?</p>
      </header>
      <RolePicker />
      <Link href="/styleguide" className="self-center text-sm text-ink-muted underline">
        Styleguide
      </Link>
    </main>
  );
}
