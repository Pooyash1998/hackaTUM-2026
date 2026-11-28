const PATHS: Record<string, string[]> = {
  tablet: [
    "M6 2.5h12a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5z",
    "M11 18.5h2",
  ],
  laptop: ["M5 5.5h14a1 1 0 0 1 1 1v9H4v-9a1 1 0 0 1 1-1z", "M2 18.5h20"],
  data: ["M5 19.5v-3", "M9.5 19.5v-6", "M14 19.5v-9", "M18.5 19.5v-13"],
  course: ["M2 9l10-5 10 5-10 5-10-5z", "M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5", "M22 9v5"],
  supplies: [
    "M5 4.5h11a3 3 0 0 1 3 3v12H8a3 3 0 0 1-3-3v-12z",
    "M5 16.5a3 3 0 0 1 3-3h11",
    "M9 8h6",
  ],
};

// Pastel category per reward icon, for icon tiles (use with data-cat)
export const REWARD_CAT: Record<string, string> = {
  tablet: "tech",
  laptop: "evening",
  data: "appointment",
  course: "reading",
  supplies: "letters",
};

export function RewardIcon({
  icon,
  size = 28,
  className,
}: {
  icon: string;
  size?: number;
  className?: string;
}) {
  const paths = PATHS[icon] ?? ["M4 8h16v12H4z", "M2 8h20V5H2z", "M12 5v15"];
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
