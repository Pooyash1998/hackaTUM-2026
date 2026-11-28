// Solid form field look (forms sit on solid surfaces, not glass)
export const FIELD =
  "min-h-12 w-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] px-4 text-base text-[var(--ink)] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]";

export const LABEL = "px-1 text-sm font-semibold tracking-wide text-ink-muted uppercase";

export const NEED_LABEL: Record<string, string> = {
  poor_eyesight: "Poor eyesight",
  hearing_loss: "Hearing loss",
  sign_language: "Sign language",
  dementia: "Dementia",
  wheelchair: "Wheelchair",
};
