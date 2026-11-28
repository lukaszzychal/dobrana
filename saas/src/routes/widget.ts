// "Widget" subdomain (K4): public, read-only studio configuration for the embedded quiz.
// Any site may read it (CORS *, no credentials); it exposes only what the quiz needs: visible bouquets,
// weights and whether the free-plan branding is shown. Never ids, keys or hidden bouquets.
import { bouquets, studios } from "../db/studios";
import { PLAN_LIMITS } from "../domain/plans";
import { NOT_FOUND, type App, type Deps } from "../env";

export const PUBLIC_ID_RE = /^[0-9a-f]{12}$/;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET", "Vary": "Origin" };

export function registerWidget(app: App, deps: Deps) {
  app.get("/w/:publicId", async (c) => {
    const publicId = c.req.param("publicId");
    const s = PUBLIC_ID_RE.test(publicId) ? await studios.byPublicId(c.env.DB, publicId, deps.now().toISOString()) : null;
    if (!s) return c.json(NOT_FOUND, 404, CORS);
    const list = (await bouquets.list(c.env.DB, s.id)).filter((b) => !b.hidden).slice(0, PLAN_LIMITS[s.plan].bouquets)
      .map(({ name, price, description, image, who, occasions, moods }) => ({ name, price, description, image, who, occasions, moods }));
    return c.json({ weights: JSON.parse(s.weights), branding: PLAN_LIMITS[s.plan].branding, bouquets: list }, 200,
      { ...CORS, "Cache-Control": "public, max-age=30" });
  });
}
