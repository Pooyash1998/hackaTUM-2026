import { ApiError, type BoardTask, type Task } from "@/lib/api";
import { plainError } from "../format";

function daysFromToday(d: Date) {
  const t = new Date();
  const a = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const b = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime();
  return Math.round((a - b) / 86400000);
}

const valid = (iso: string) => !isNaN(new Date(iso).getTime());

// "Thu 3 Dec"
export function formatDay(iso: string) {
  if (!valid(iso)) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// "Today", "Tomorrow", "In 5 days", "2 days ago"
export function relativeDay(iso: string) {
  if (!valid(iso)) return "";
  const n = daysFromToday(new Date(iso));
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return n > 0 ? `In ${n} days` : `${-n} days ago`;
}

export function formatTime(iso: string) {
  if (!valid(iso)) return "";
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export function partOfDay(iso: string) {
  if (!valid(iso)) return "";
  const h = new Date(iso).getHours();
  return h < 12 ? "Morning" : h < 17 ? "Afternoon" : h < 21 ? "Evening" : "Night";
}

// "Thu 3 Dec, 14:00" in the viewer's local time
export function formatStart(iso: string) {
  if (!valid(iso)) return "";
  const n = daysFromToday(new Date(iso));
  const day = n === 0 ? "Today" : n === 1 ? "Tomorrow" : formatDay(iso);
  return `${day}, ${formatTime(iso)}`;
}

export function formatDuration(min: number) {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  const hours = h === 1 ? "1 hour" : `${h} hours`;
  return m ? `${h} h ${m} min` : hours;
}

export function formatPlace(t: Task & { distance_km?: number | null }) {
  if (t.mode === "remote") return t.category === "chat" ? "Remote, video call" : "Remote";
  const where = t.district ?? t.city ?? t.senior_city;
  const km = typeof t.distance_km === "number" ? `${t.distance_km.toFixed(1)} km` : null;
  return [where, km].filter(Boolean).join(", ") || "In person";
}

export function seniorLine(t: Task) {
  return [t.senior_first_name, t.senior_age].filter(Boolean).join(", ");
}

export const isLocked = (t: BoardTask) => !t.eligible;

// Language the task happens in
export const taskLanguage = (t: Task) => t.language ?? t.senior_languages[0] ?? null;

export function claimError(e: unknown) {
  if (e instanceof ApiError && e.status === 409)
    return e.message && e.message !== "Conflict" ? e.message : "Someone else just took this task.";
  if (e instanceof ApiError && e.status === 403)
    return e.message && e.message !== "Forbidden"
      ? e.message
      : "Only verified volunteers can do this task.";
  return plainError(e);
}
