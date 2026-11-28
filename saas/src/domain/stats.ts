// Widget statistics (Pro feature): parsing of anonymous events and the summary shown in the panel.
export const STATS_DAYS = 14;
export type WidgetEvent = { type: "start" } | { type: "finish"; bouquet: string };

/** Events arrive as text (navigator.sendBeacon, no CORS preflight); anything unexpected is rejected. */
export function parseEvent(raw: string): WidgetEvent | null {
  let o: unknown;
  try { o = JSON.parse(raw); } catch { return null; }
  const e = (o ?? {}) as Record<string, unknown>;
  if (e.type === "start") return { type: "start" };
  if (e.type === "finish" && typeof e.bouquet === "string" && e.bouquet.length > 0 && e.bouquet.length <= 60) return { type: "finish", bouquet: e.bouquet };
  return null;
}

export const dayOf = (now: Date): string => now.toISOString().slice(0, 10);
export const sinceDay = (now: Date, days = STATS_DAYS): string => dayOf(new Date(now.getTime() - (days - 1) * 86_400_000));

export type Summary = { days: number; starts: number; finishes: number; completion: number; top: { bouquet: string; wins: number }[] };
export function summarize(totals: { starts: number; finishes: number }, wins: { bouquet: string; wins: number }[], days = STATS_DAYS): Summary {
  const completion = totals.starts > 0 ? Math.round((totals.finishes / totals.starts) * 100) : 0;
  return { days, starts: totals.starts, finishes: totals.finishes, completion: Math.min(completion, 100), top: wins.slice(0, 5) };
}
