import { describe, expect, it } from "vitest";
import worker, { isPanelHost } from "./worker";

// Fake static file server: returns the requested path.
const env = { ASSETS: { fetch: async (r: Request) => new Response(new URL(r.url).pathname) } } as never;
const ctx = { waitUntil() {}, passThroughOnException() {} } as never;
const get = async (url: string) => (await worker.fetch(new Request(url), env, ctx)).text();

describe("Worker: two domains (K2 ordering, K3 dashboard)", () => {
  it("on the dashboard domain the home page is the dashboard, on the ordering domain the bouquet list", async () => {
    expect(isPanelHost("dobrana-panel.lukaszzychal.dev")).toBe(true);
    expect(isPanelHost("dobrana-zamowienia.lukaszzychal.dev")).toBe(false);
    expect(await get("https://dobrana-panel.lukaszzychal.dev/")).toBe("/panel/");
    expect(await get("https://dobrana-zamowienia.lukaszzychal.dev/")).toBe("/");
  });
});
