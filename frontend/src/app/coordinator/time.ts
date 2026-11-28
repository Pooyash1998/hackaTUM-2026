// Date helpers in the senior's local time zone
const ZONES: Record<string, string> = { Germany: "Europe/Berlin", Kenya: "Africa/Nairobi" };
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export const zoneFor = (country?: string | null) => (country && ZONES[country]) || undefined;

function parts(d: Date, tz?: string) {
  const p = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(d);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value ?? 0);
  return {
    y: get("year"),
    m: get("month"),
    d: get("day"),
    h: get("hour"),
    mi: get("minute"),
    s: get("second"),
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

// "2026-12-03" + "14:00" in tz -> UTC Date
export function zonedToUtc(date: string, time: string, tz?: string) {
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const p = parts(new Date(guess), tz);
  const offset = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - guess;
  return new Date(guess - offset);
}

// Next date (1 to 7 days ahead) that falls on `day` ("thu"), as "YYYY-MM-DD"
export function nextDate(day: string, tz?: string) {
  const p = parts(new Date(), tz);
  const today = new Date(Date.UTC(p.y, p.m - 1, p.d));
  const want = Math.max(0, DAY_KEYS.indexOf(day.slice(0, 3).toLowerCase()));
  const ahead = (want - today.getUTCDay() + 7) % 7 || 7;
  today.setUTCDate(today.getUTCDate() + ahead);
  return `${today.getUTCFullYear()}-${pad(today.getUTCMonth() + 1)}-${pad(today.getUTCDate())}`;
}

export function dayKey(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return DAY_KEYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

export function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(":").map(Number);
  const total = Math.min(23 * 60 + 59, h * 60 + m + minutes);
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

// "Thursday 3 Dec, 14:00"
export function formatWhen(iso: string, tz?: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const date = d.toLocaleDateString("en-GB", {
    timeZone: tz,
    weekday: "long",
    day: "numeric",
    month: "short",
  });
  const time = d.toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  return `${date}, ${time}`;
}

export function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = minutes / 60;
  return h === 1 ? "1 hour" : `${Number.isInteger(h) ? h : h.toFixed(1)} hours`;
}

// "in 5 days" from a "YYYY-MM-DD" date in tz
export function relativeDay(date: string, tz?: string) {
  const p = parts(new Date(), tz);
  const [y, m, d] = date.split("-").map(Number);
  const diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(p.y, p.m - 1, p.d)) / 86400000);
  if (isNaN(diff)) return "";
  if (diff === 0) return "today";
  if (diff === 1) return "tomorrow";
  if (diff < 0) return "in the past";
  return `in ${diff} days`;
}

export function partOfDay(time: string) {
  const h = Number(time.split(":")[0]);
  return h < 12 ? "morning" : h < 17 ? "afternoon" : h < 21 ? "evening" : "night";
}

// "2026-12-03" -> "Thursday 3 Dec"
export function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "short",
  });
}
