// Studio key handling and API calls. The key arrives in the URL fragment (#k=…), which browsers never send
// to the server, is kept in localStorage and goes to the API only in the X-Studio-Key header.
import { KEY_RE } from "../../../src/domain/access";

const STORE = "dobrana-studio-key";

export function readKey(): string | null {
  const fromHash = new URLSearchParams(location.hash.slice(1)).get("k");
  if (fromHash && KEY_RE.test(fromHash)) {
    saveKey(fromHash);
    history.replaceState(null, "", location.pathname);
    return fromHash;
  }
  try { const k = localStorage.getItem(STORE); return k && KEY_RE.test(k) ? k : null; } catch { return null; }
}
export function saveKey(key: string) { try { localStorage.setItem(STORE, key); } catch { /* private window: link still works */ } }
export const studioLink = (key: string) => `${location.origin}/studio/#k=${key}`;

export async function api<T>(key: string, path: string, init: RequestInit = {}): Promise<{ status: number; body: T }> {
  const r = await fetch(`/api${path}`, { ...init, headers: { "content-type": "application/json", "x-studio-key": key, ...(init.headers ?? {}) } });
  return { status: r.status, body: (await r.json().catch(() => ({}))) as T };
}
