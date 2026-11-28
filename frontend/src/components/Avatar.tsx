import { createAvatar } from "@dicebear/core";
import { lorelei, notionists } from "@dicebear/collection";
import { LineIcon, type LineIconName } from "./LineIcon";
import { cx } from "./glass/cx";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
export type AvatarRole = "volunteer" | "coordinator" | "sponsor";
export type AvatarBadge = AvatarRole | "verified";

const PX: Record<AvatarSize, number> = { xs: 24, sm: 32, md: 40, lg: 56, xl: 80, "2xl": 120 };
const TEXT: Record<AvatarSize, string> = {
  xs: "text-[10px]",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-lg",
  xl: "text-2xl",
  "2xl": "text-4xl",
};
const BADGE: Record<AvatarSize, string> = {
  xs: "hidden",
  sm: "size-3.5 [&_svg]:size-2",
  md: "size-4 [&_svg]:size-2.5",
  lg: "size-5 [&_svg]:size-3",
  xl: "size-7 [&_svg]:size-4",
  "2xl": "size-9 [&_svg]:size-5",
};

// pastel backgrounds from the brand and category palette (dicebear wants hex without #)
const PASTELS = ["e9e0ff", "f4efff", "dceaff", "ffe6d5", "ffdfeb", "d8f6e1", "fff1b8", "d3f3ee"];
const SENIOR_PASTELS = ["ffe6d5", "fff1b8", "ffdfeb", "e9e0ff", "d3f3ee"];
const SKIN = ["f2d3b1", "e8bd94", "c68e65", "a86f4c", "7a4a2f", "5c3a21"];
const GREY_HAIR = ["9e9aa8", "bdb9c4", "d8d5de", "e9e7ee", "6f6a78"];

const cache = new Map<string, string>();

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function illustrated(kind: "young" | "senior", seed: string) {
  const key = `${kind}:${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let uri = "";
  try {
    uri =
      kind === "young"
        ? createAvatar(notionists, {
            seed,
            backgroundColor: PASTELS,
            scale: 112,
            translateY: 6,
          }).toDataUri()
        : createAvatar(lorelei, {
            seed,
            backgroundColor: SENIOR_PASTELS,
            hairColor: GREY_HAIR,
            skinColor: SKIN,
            glassesProbability: 45,
            mouth: ["happy01", "happy02", "happy03", "happy04", "happy05", "happy06", "happy07"],
          }).toDataUri();
  } catch {}
  cache.set(key, uri);
  return uri;
}

export function initials(name: string) {
  const words = name.split(/\s+/).filter((w) => /\p{L}/u.test(w));
  // short acronyms like "IMC" stay whole
  if (words.length === 1 && /^[A-Z]{2,3}$/.test(words[0])) return words[0];
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

const BADGE_ICON: Record<AvatarBadge, LineIconName> = {
  volunteer: "heart",
  coordinator: "clipboard",
  sponsor: "chart",
  verified: "check",
};

type BaseProps = {
  name: string;
  size?: AvatarSize;
  ring?: boolean;
  badge?: AvatarBadge;
  className?: string;
};

function Frame({
  src,
  name,
  size = "md",
  ring,
  badge,
  className,
  seed,
}: BaseProps & { src: string; seed: string }) {
  const px = PX[size];
  return (
    <span
      className={cx("relative inline-flex shrink-0", className)}
      style={{ width: px, height: px }}
    >
      {src ? (
        <img
          src={src}
          alt=""
          width={px}
          height={px}
          draggable={false}
          className={cx("size-full rounded-full object-cover", ring && "ring-[3px] ring-white")}
        />
      ) : (
        <span
          aria-hidden
          data-cat={["chat", "tech", "letters", "visit", "walk", "reading"][hash(seed) % 6]}
          className={cx(
            "flex size-full items-center justify-center rounded-full bg-cat-bg font-display font-semibold text-cat-fg",
            TEXT[size],
            ring && "ring-[3px] ring-white",
          )}
        >
          {initials(name)}
        </span>
      )}
      {badge && (
        <span
          title={badge === "verified" ? "Verified" : badge}
          className={cx(
            "absolute -right-0.5 -bottom-0.5 flex items-center justify-center rounded-full text-white ring-2 ring-white",
            badge === "verified" ? "bg-success" : "bg-brand",
            BADGE[size],
          )}
        >
          <LineIcon name={BADGE_ICON[badge]} strokeWidth={2.5} />
        </span>
      )}
    </span>
  );
}

// Person avatar. Volunteers and coordinators get an illustration, sponsors (organisations) initials.
export function Avatar({
  id,
  role = "volunteer",
  illustration = role !== "sponsor",
  ...rest
}: BaseProps & { id: number | string; role?: AvatarRole; illustration?: boolean }) {
  const seed = `${role}-${id}-${rest.name}`;
  const src = illustration ? illustrated("young", seed) : "";
  return <Frame src={src} seed={seed} {...rest} />;
}

// Softer illustrated style for seniors: grey hair, warm backgrounds
export function SeniorAvatar({ id, ...rest }: BaseProps & { id: number | string }) {
  const seed = `senior-${id}-${rest.name}`;
  return <Frame src={illustrated("senior", seed)} seed={seed} {...rest} />;
}
