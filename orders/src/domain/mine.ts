// "My orders" in showcase mode: tokens of your own orders from this browser, passed in the link (?t=a,b,c).
// Shared by the server (dashboard board), the status page and the dashboard.
import { TOKEN_RE } from "./status";

export const MINE_PARAM = "t";
export const MINE_MAX = 5;

/** Valid tokens without duplicates, in the given order, at most MINE_MAX. */
export function parseMine(raw: readonly unknown[] | string | null | undefined): string[] {
  const list = typeof raw === "string" ? raw.split(",") : (raw ?? []);
  const out: string[] = [];
  for (const t of list) if (typeof t === "string" && TOKEN_RE.test(t) && !out.includes(t)) out.push(t);
  return out.slice(0, MINE_MAX);
}
