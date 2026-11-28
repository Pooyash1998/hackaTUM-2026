import { ApiError, type TimeWindow } from "@/lib/api";

// Mirrors backend CONFIG.credits.call, shown before confirmation
export const CALL_CREDITS = 10;

const DAY_NAMES: Record<string, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

function dayName(day: string) {
  const short = DAY_NAMES[day.slice(0, 3).toLowerCase()];
  if (short) return short;
  const d = new Date(day);
  return isNaN(d.getTime()) ? day : d.toLocaleDateString("en-GB", { weekday: "long" });
}

// { day: "thu", start: "14:00", end: "17:00" } -> "Thursday 14:00 to 17:00"
export function formatWindow(w?: TimeWindow | null) {
  if (!w) return "Any time";
  return `${dayName(w.day)} ${w.start} to ${w.end}`;
}

export function formatDate(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

export function formatClock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function plainError(e: unknown) {
  if (e instanceof ApiError) return e.message || "Something went wrong. Please try again.";
  if (e instanceof TypeError) return "Can't reach the server. Check your connection and try again.";
  if (e instanceof Error && e.message) return e.message;
  return "Something went wrong. Please try again.";
}
