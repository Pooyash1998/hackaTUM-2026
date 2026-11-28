import { cx } from "@/components/glass/cx";
import { catForName } from "./catalog";
import { UiIcon } from "./icons";

// TODO: swap for components/Avatar.tsx (same props) once it lands on main
type Size = "xs" | "sm" | "md" | "lg" | "xl";
type Props = {
  id?: number | string;
  name: string;
  size?: Size;
  ring?: boolean;
  badge?: "verified";
  className?: string;
};

const DIMS: Record<Size, string> = {
  xs: "size-6 text-[10px]",
  sm: "size-8 text-xs",
  md: "size-10 text-sm",
  lg: "size-14 text-lg",
  xl: "size-20 text-2xl",
};

function initials(name: string) {
  return name
    .replace(/^(Herr|Frau|Mr|Mrs|Ms)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({ id, name, size = "md", ring, badge, className }: Props) {
  return (
    <span className={cx("relative inline-flex shrink-0", className)}>
      <span
        aria-hidden
        data-cat={catForName(`${id ?? ""}${name}`)}
        className={cx(
          "inline-flex items-center justify-center rounded-full bg-cat-bg font-display font-semibold text-cat-fg",
          ring && "ring-[3px] ring-white",
          DIMS[size],
        )}
      >
        {initials(name) || "?"}
      </span>
      {badge && (
        <span
          title="Verified"
          className="absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full bg-success text-white ring-2 ring-white"
        >
          <UiIcon name="check" className="size-2.5" />
        </span>
      )}
    </span>
  );
}

export const SeniorAvatar = Avatar;
