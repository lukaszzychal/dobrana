import { describe, expect, it } from "vitest";
import worker, { isPanelHost } from "./worker";

// Udawany serwer plików statycznych: zwraca ścieżkę, o którą poproszono.
const env = { ASSETS: { fetch: async (r: Request) => new Response(new URL(r.url).pathname) } } as never;
const ctx = { waitUntil() {}, passThroughOnException() {} } as never;
const get = async (url: string) => (await worker.fetch(new Request(url), env, ctx)).text();

describe("Worker: dwie domeny (K2 zamówienia, K3 panel)", () => {
  it("na domenie panelu strona główna to panel, na domenie zamówień lista bukietów", async () => {
    expect(isPanelHost("dobrana-panel.lukaszzychal.dev")).toBe(true);
    expect(isPanelHost("dobrana-zamowienia.lukaszzychal.dev")).toBe(false);
    expect(await get("https://dobrana-panel.lukaszzychal.dev/")).toBe("/panel/");
    expect(await get("https://dobrana-zamowienia.lukaszzychal.dev/")).toBe("/");
  });
});
