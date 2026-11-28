// Short category labels for tiles and tags
export const CAT_SHORT: Record<string, string> = {
  chat: "Chat",
  reading: "Read or play",
  tech: "Tech help",
  letters: "Letters",
  visit: "Visit",
  walk: "Walk",
  errands: "Errands",
  household: "Jobs at home",
  appointment: "Appointment",
  christmas: "Christmas",
  evening: "Evening",
  event: "Care home event",
};

// Needs reuse the pastel category palette
export const NEED_CAT: Record<string, string> = {
  poor_eyesight: "tech",
  hearing_loss: "letters",
  sign_language: "reading",
  dementia: "evening",
  wheelchair: "walk",
};

// Stable pastel per name for avatars
const PALETTE = Object.keys(CAT_SHORT);
export function catForName(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length];
}
