// Demo access to a studio (ADR saas 0001): a random 128-bit key shown once and kept by the browser.
// The database stores only its SHA-256 hash, so a database leak does not grant access.
export const KEY_RE = /^[0-9a-f]{32}$/;

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");

export const newKey = (): string => hex(crypto.getRandomValues(new Uint8Array(16)));

/** Short public id for the widget snippet; different from the key and useless for writes. */
export const newPublicId = (): string => hex(crypto.getRandomValues(new Uint8Array(6)));

export async function hashKey(key: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key))));
}
