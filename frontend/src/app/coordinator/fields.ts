// Form field look, tokens only so theme changes apply
const FOCUS =
  "transition-colors hover:border-brand-200 focus-visible:border-brand focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-brand-100";

export const FIELD = `h-12 w-full rounded-control border-[1.5px] border-line bg-[var(--surface)] px-5 text-base text-ink placeholder:text-ink-muted ${FOCUS}`;

export const TEXTAREA = `w-full rounded-glass border-[1.5px] border-line bg-[var(--surface)] px-5 py-3 text-base text-ink placeholder:text-ink-muted ${FOCUS}`;

export const LABEL = "px-1 text-sm font-semibold text-heading";

export const SECTION = "font-display text-xl font-semibold text-heading";

export const NEED_LABEL: Record<string, string> = {
  poor_eyesight: "Poor eyesight",
  hearing_loss: "Hearing loss",
  sign_language: "Sign language",
  dementia: "Dementia",
  wheelchair: "Wheelchair",
};

export const SKILL_LABEL: Record<string, string> = {
  low_vision_support: "Low vision support",
  hearing_loss_support: "Hearing loss support",
  sign_language: "Sign language",
  dementia_experience: "Dementia experience",
  mobility_assistance: "Mobility help",
};
