// "Studio" subdomain (K4): demo studio creation, key authentication and bouquet management.
import K1_BOUQUETS from "../../../src/data/bouquets.json";
import { WEIGHTS } from "../../../src/lib/matcher";
import { bouquets, stats, studios } from "../db/studios";
import { hashKey, KEY_RE } from "../domain/access";
import { catalogIdAfterEdit, validateBouquet, type BouquetInput } from "../domain/bouquet";
import { isStep, launched, parseOnboarding } from "../domain/onboarding";
import { canAddBouquet, expiresAt, PLAN_LIMITS } from "../domain/plans";
import { sinceDay, summarize } from "../domain/stats";
import { fromEngine, toEngine, validateWeights } from "../domain/weights";
import { NOT_FOUND, overLimit, TOO_MANY, type App, type Ctx, type Deps } from "../env";

const UNAUTHORIZED = { error: "Brak dostępu do pracowni. Otwórz zapisany link albo załóż nową pracownię demo." } as const;
const seedInput = (b: (typeof K1_BOUQUETS)[number]): BouquetInput =>
  ({ name: b.name, price: b.price, description: b.description, image: b.image, who: b.who, occasions: b.occasions, moods: b.moods });

export function registerStudio(app: App, deps: Deps) {
  // Create a demo studio seeded with the K1 bouquets. The key is returned once and never stored in plain text.
  app.post("/studios", async (c) => {
    if (await overLimit(c.env.STUDIO_CREATE_LIMIT, c)) return c.json(TOO_MANY, 429);
    const now = deps.now();
    const key = deps.key();
    const studio = { id: deps.id(), publicId: deps.publicId(), keyHash: await hashKey(key), name: "Pracownia demo", weights: JSON.stringify(WEIGHTS), createdAt: now.toISOString(), expiresAt: expiresAt(now) };
    await studios.create(c.env.DB, studio, K1_BOUQUETS.map((b) => ({ id: deps.id(), input: seedInput(b), catalogId: b.id })));
    return c.json({ key, publicId: studio.publicId, expiresAt: studio.expiresAt }, 201);
  });

  // Every route below needs the studio key in the X-Studio-Key header (not in the URL, so it stays out of logs).
  app.use("/studio/*", async (c, next) => {
    const key = c.req.header("x-studio-key") ?? "";
    const s = KEY_RE.test(key) ? await studios.byKeyHash(c.env.DB, await hashKey(key), deps.now().toISOString()) : null;
    if (!s) return c.json(UNAUTHORIZED, 401);
    c.set("studioId", s.id);
    c.set("plan", s.plan);
    await next();
  });
  const writeGuard = async (c: Ctx) => (await overLimit(c.env.WRITE_LIMIT, c)) ? c.json(TOO_MANY, 429) : null;

  app.get("/studio", async (c) => {
    const db = c.env.DB;
    const s = await studios.byId(db, c.get("studioId"));
    if (!s) return c.json(NOT_FOUND, 404);
    const onboarding = parseOnboarding(s.onboarding);
    return c.json({
      name: s.name, plan: s.plan, publicId: s.public_id, expiresAt: s.expires_at,
      weights: fromEngine(JSON.parse(s.weights)), onboarding, launched: launched(onboarding),
      subscription: { status: s.subscription_status, trialEndsAt: s.trial_ends_at, portal: !!s.stripe_customer_id },
      limits: PLAN_LIMITS[s.plan], bouquets: await bouquets.list(db, s.id),
    });
  });

  app.post("/studio/bouquets", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const v = validateBouquet(await c.req.json().catch(() => null));
    if (!v.ok) return c.json({ errors: v.errors }, 422);
    const db = c.env.DB;
    const studioId = c.get("studioId");
    if (!canAddBouquet(c.get("plan"), await bouquets.count(db, studioId))) {
      return c.json({ error: `Plan darmowy pozwala na ${PLAN_LIMITS.free.bouquets} bukietów. Przejdź na Pro, żeby dodać więcej.`, code: "plan_limit" }, 403);
    }
    const id = deps.id();
    await bouquets.insert(db, studioId, id, v.value, deps.now().toISOString());
    await studios.markStep(db, studioId, "bouquets");
    return c.json({ id }, 201);
  });

  app.put("/studio/bouquets/:id", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const v = validateBouquet(await c.req.json().catch(() => null));
    if (!v.ok) return c.json({ errors: v.errors }, 422);
    const current = await bouquets.catalogIdOf(c.env.DB, c.get("studioId"), c.req.param("id"));
    const ok = await bouquets.update(c.env.DB, c.get("studioId"), c.req.param("id"), v.value, deps.now().toISOString(), catalogIdAfterEdit(current, v.value));
    if (ok) await studios.markStep(c.env.DB, c.get("studioId"), "bouquets");
    return ok ? c.json({ ok: true }) : c.json(NOT_FOUND, 404);
  });

  app.patch("/studio/bouquets/:id/visibility", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const body = (await c.req.json().catch(() => null)) as { hidden?: unknown } | null;
    if (typeof body?.hidden !== "boolean") return c.json({ error: "Nieprawidłowe żądanie." }, 400);
    const ok = await bouquets.setHidden(c.env.DB, c.get("studioId"), c.req.param("id"), body.hidden, deps.now().toISOString());
    return ok ? c.json({ ok: true }) : c.json(NOT_FOUND, 404);
  });

  app.put("/studio/weights", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const w = validateWeights(await c.req.json().catch(() => null));
    if (!w) return c.json({ error: "Wagi: liczby całkowite od 0 do 5, co najmniej jedna większa od zera." }, 422);
    await studios.setWeights(c.env.DB, c.get("studioId"), JSON.stringify(toEngine(w)));
    return c.json({ weights: w });
  });

  // Steps without their own write (widget code copied, plan kept free) are marked explicitly.
  app.post("/studio/onboarding", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const step = ((await c.req.json().catch(() => null)) as { step?: unknown } | null)?.step;
    if (!isStep(step)) return c.json({ error: "Nieznany krok." }, 400);
    await studios.markStep(c.env.DB, c.get("studioId"), step);
    return c.json({ ok: true });
  });

  // Statistics are a Pro feature; counters are collected for every plan, so they appear right after upgrading.
  app.get("/studio/stats", async (c) => {
    if (!PLAN_LIMITS[c.get("plan")].stats) return c.json({ error: "Statystyki są w planie Pro.", code: "plan_required" }, 403);
    const since = sinceDay(deps.now());
    const id = c.get("studioId");
    return c.json(summarize(await stats.totals(c.env.DB, id, since), await stats.wins(c.env.DB, id, since)));
  });

  app.delete("/studio/bouquets/:id", async (c) => {
    const limited = await writeGuard(c); if (limited) return limited;
    const ok = await bouquets.remove(c.env.DB, c.get("studioId"), c.req.param("id"));
    return ok ? c.json({ ok: true }) : c.json(NOT_FOUND, 404);
  });
}
