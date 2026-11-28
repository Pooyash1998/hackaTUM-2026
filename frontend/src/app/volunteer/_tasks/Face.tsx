import { cx } from "@/components/glass/cx";

// TODO: swap to components/Avatar once it lands on main
const TINTS = ["chat", "reading", "tech", "letters", "visit", "walk", "errands", "household"];

export function Face({ name, size = "md" }: { name: string; size?: "sm" | "md" | "lg" }) {
  const hash = [...name].reduce((h, c) => h + c.charCodeAt(0), 0);
  const dim = { sm: "size-8 text-xs", md: "size-11 text-sm", lg: "size-16 text-xl" }[size];
  return (
    <span
      data-cat={TINTS[hash % TINTS.length]}
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center rounded-full bg-cat-bg font-display font-semibold text-cat-fg",
        dim,
      )}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}
