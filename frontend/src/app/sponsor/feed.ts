import { API_URL, type SessionRow } from "@/lib/api";

// Latest confirmed sessions across all coordinators, for the impact feed
export async function recentImpact(limit = 6): Promise<SessionRow[]> {
  const get = async <T>(path: string): Promise<T> => {
    const r = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!r.ok) throw new Error(r.statusText);
    return r.json();
  };
  const coords = await get<{ id: number }[]>("/coordinators");
  const lists = await Promise.all(
    coords.map((c) =>
      get<SessionRow[]>(`/coordinators/${c.id}/sessions?status=all`).catch(() => []),
    ),
  );
  return lists
    .flat()
    .filter((s) => s.status === "confirmed" && s.credits_awarded > 0)
    .sort((a, b) => (b.ended_at ?? b.started_at).localeCompare(a.ended_at ?? a.started_at))
    .slice(0, limit);
}

export function timeAgo(iso: string | null) {
  if (!iso) return "";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
