// "Widget" subdomain (K4): public, read-only studio configuration for the embedded quiz.
// Any site may read it (CORS *, no credentials); it exposes only what the quiz needs: visible bouquets,
// weights and whether the free-plan branding is shown. Never ids, keys or hidden bouquets.
import { bouquets, stats, studios } from "../db/studios";
import { PLAN_LIMITS } from "../domain/plans";
import { dayOf, parseEvent } from "../domain/stats";
import { NOT_FOUND, overLimit, type App, type Deps } from "../env";

export const PUBLIC_ID_RE = /^[0-9a-f]{12}$/;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST", "Vary": "Origin" };

export function registerWidget(app: App, deps: Deps) {
  app.get("/w/:publicId", async (c) => {
    const publicId = c.req.param("publicId");
    const s = PUBLIC_ID_RE.test(publicId) ? await studios.byPublicId(c.env.DB, publicId, deps.now().toISOString()) : null;
    if (!s) return c.json(NOT_FOUND, 404, CORS);
    const list = (await bouquets.list(c.env.DB, s.id)).filter((b) => !b.hidden).slice(0, PLAN_LIMITS[s.plan].bouquets)
      .map(({ name, price, description, image, who, occasions, moods, catalog_id }) => ({ name, price, description, image, who, occasions, moods, catalogId: catalog_id }));
    return c.json({ weights: JSON.parse(s.weights), branding: PLAN_LIMITS[s.plan].branding, bouquets: list }, 200,
      { ...CORS, "Cache-Control": "public, max-age=30" });
  });

  // Anonymous quiz events from the widget (sent as text by navigator.sendBeacon, so no CORS preflight).
  // No cookies, no IPs stored; only per-day counters. Rate-limited per IP; unknown bouquets are ignored.
  app.post("/w/:publicId/events", async (c) => {
    if (await overLimit(c.env.EVENT_LIMIT, c)) return c.body(null, 204, CORS);
    const publicId = c.req.param("publicId");
    const now = deps.now();
    const s = PUBLIC_ID_RE.test(publicId) ? await studios.byPublicId(c.env.DB, publicId, now.toISOString()) : null;
    const e = parseEvent((await c.req.text()).slice(0, 500));
    if (!s || !e) return c.body(null, 204, CORS);
    if (e.type === "finish" && !(await bouquets.list(c.env.DB, s.id)).some((b) => b.name === e.bouquet && !b.hidden)) return c.body(null, 204, CORS);
    await stats.record(c.env.DB, s.id, dayOf(now), e);
    return c.body(null, 204, CORS);
  });
}
