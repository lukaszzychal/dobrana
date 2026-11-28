// „Moje zamówienia” w trybie pokazowym: tokeny własnych zamówień z tej przeglądarki, przekazywane w linku (?t=a,b,c).
// Wspólne dla serwera (tablica panelu), strony statusu i panelu.
import { TOKEN_RE } from "./status";

export const MINE_PARAM = "t";
export const MINE_MAX = 5;

/** Poprawne tokeny bez powtórzeń, w podanej kolejności, najwyżej MINE_MAX. */
export function parseMine(raw: readonly unknown[] | string | null | undefined): string[] {
  const list = typeof raw === "string" ? raw.split(",") : (raw ?? []);
  const out: string[] = [];
  for (const t of list) if (typeof t === "string" && TOKEN_RE.test(t) && !out.includes(t)) out.push(t);
  return out.slice(0, MINE_MAX);
}
