// API tests on a local D1 (Miniflare via Wrangler's getPlatformProxy). Clock and ids are injected.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { checkoutParams, TRIAL_DAYS, type Billing, type CheckoutInput } from "../src/billing";
import { createApp } from "../src/app";
import { cleanupExpired } from "../src/cleanup";
import { studios } from "../src/db/studios";
import { GALLERY } from "../src/domain/bouquet";
import type { Env } from "../src/env";

let env: Env;
let dispose: () => Promise<void>;
let clock = new Date("2026-11-28T10:00:00Z");
let n = 0;
// Fake Stripe: records checkouts; a webhook is "signed" when the signature header is "valid".
const checkouts: CheckoutInput[] = [];
const cancelled: string[] = [];
const billing: Billing = {
  createCheckout: async (i) => { checkouts.push(i); return { url: `https://checkout.stripe.test/${i.studioId}` }; },
  createPortal: async (customerId) => ({ url: `https://billing.stripe.test/${customerId}` }),
  cancelSubscription: async (id) => { cancelled.push(id); },
  verifyEvent: async (payload, signature) => { if (signature !== "valid") throw new Error("bad signature"); return JSON.parse(payload); },
};
const app = createApp({ now: () => clock, id: () => `id-${++n}`, key: () => (++n).toString(16).padStart(32, "0"), publicId: () => (++n).toString(16).padStart(12, "0"), billing: () => billing });
const call = (path: string, init: RequestInit = {}, key?: string) =>
  app.request(`http://x/api${path}`, { ...init, headers: { "content-type": "application/json", ...(key ? { "x-studio-key": key } : {}), ...(init.headers ?? {}) } }, env);
const create = async () => (await (await call("/studios", { method: "POST" })).json()) as { key: string; publicId: string; expiresAt: string };
const studio = async (key: string) => (await (await call("/studio", {}, key)).json()) as { plan: string; bouquets: { id: string; name: string; hidden: boolean }[] };
const bouquet = { name: "Nowy", price: 199, description: "", image: GALLERY[1], who: ["praca"], occasions: ["bez"], moods: ["elegancki"] };

beforeAll(async () => {
  const p = await getPlatformProxy<Env>({ configPath: "wrangler.jsonc", persist: false });
  // Rate limits from wrangler.jsonc are disabled here; the limiter itself is a Cloudflare binding.
  const { STUDIO_CREATE_LIMIT: _c, WRITE_LIMIT: _w, EVENT_LIMIT: _e, ...bindings } = p.env;
  env = bindings; dispose = p.dispose;
  for (const f of ["migrations/0001_init.sql", "migrations/0002_onboarding.sql", "migrations/0003_billing.sql", "migrations/0004_stats.sql", "migrations/0005_catalog.sql"]) {
  const sql = readFileSync(f, "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  await env.DB.batch(sql.split(";").map((q) => q.trim()).filter(Boolean).map((q) => env.DB.prepare(q)));
  }
});
afterAll(async () => { await dispose(); });

describe("demo studio", () => {
  it("is created with the 8 K1 bouquets and a key that is never stored in plain text", async () => {
    const r = await call("/studios", { method: "POST" });
    expect(r.status).toBe(201);
    const { key, expiresAt } = (await r.json()) as { key: string; expiresAt: string };
    expect(expiresAt).toBe("2026-12-05T10:00:00.000Z");
    const s = await studio(key);
    expect(s.plan).toBe("free");
    expect(s.bouquets).toHaveLength(8);
    const stored = await env.DB.prepare("SELECT COUNT(*) AS n FROM studios WHERE key_hash = ?1 OR public_id = ?1").bind(key).first<number>("n");
    expect(stored).toBe(0);
  });
  it("requires a valid key: missing, malformed and unknown keys get 401", async () => {
    expect((await call("/studio")).status).toBe(401);
    expect((await call("/studio", {}, "not-a-key")).status).toBe(401);
    expect((await call("/studio", {}, "f".repeat(32))).status).toBe(401);
  });
});

describe("bouquets", () => {
  it("edit, hide and delete own bouquets; invalid data gets field errors", async () => {
    const { key } = await create();
    const [first] = (await studio(key)).bouquets;
    expect((await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify({ ...bouquet, name: "Zmieniony" }) }, key)).status).toBe(200);
    expect((await call(`/studio/bouquets/${first!.id}/visibility`, { method: "PATCH", body: JSON.stringify({ hidden: true }) }, key)).status).toBe(200);
    let s = await studio(key);
    expect(s.bouquets[0]).toMatchObject({ name: "Zmieniony", hidden: true });
    const bad = await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify({ ...bouquet, price: 0 }) }, key);
    expect(bad.status).toBe(422);
    expect((await call(`/studio/bouquets/${first!.id}`, { method: "DELETE" }, key)).status).toBe(200);
    s = await studio(key);
    expect(s.bouquets).toHaveLength(7);
  });
  it("free plan: the 9th bouquet is refused on the server; after deleting one there is room again", async () => {
    const { key } = await create();
    const full = await call("/studio/bouquets", { method: "POST", body: JSON.stringify(bouquet) }, key);
    expect(full.status).toBe(403);
    expect(((await full.json()) as { code: string }).code).toBe("plan_limit");
    const [first] = (await studio(key)).bouquets;
    await call(`/studio/bouquets/${first!.id}`, { method: "DELETE" }, key);
    expect((await call("/studio/bouquets", { method: "POST", body: JSON.stringify(bouquet) }, key)).status).toBe(201);
  });
});

describe("tenant isolation", () => {
  it("studio B cannot read, edit, hide or delete studio A's bouquets", async () => {
    const a = await create();
    const b = await create();
    const [target] = (await studio(a.key)).bouquets;
    const id = target!.id;
    expect((await call(`/studio/bouquets/${id}`, { method: "PUT", body: JSON.stringify(bouquet) }, b.key)).status).toBe(404);
    expect((await call(`/studio/bouquets/${id}/visibility`, { method: "PATCH", body: JSON.stringify({ hidden: true }) }, b.key)).status).toBe(404);
    expect((await call(`/studio/bouquets/${id}`, { method: "DELETE" }, b.key)).status).toBe(404);
    expect((await studio(b.key)).bouquets.map((x) => x.id)).not.toContain(id);
    expect((await studio(a.key)).bouquets.find((x) => x.id === id)).toMatchObject({ name: target!.name, hidden: false });
  });
});

describe("expiry and cleanup", () => {
  it("an expired studio no longer authenticates and the daily cleanup removes it with its bouquets", async () => {
    const { key } = await create();
    clock = new Date("2026-12-06T10:00:00Z");
    expect((await call("/studio", {}, key)).status).toBe(401);
    const removed = await studios.deleteExpired(env.DB, clock.toISOString());
    expect(removed).toBeGreaterThan(0);
    const orphans = await env.DB.prepare("SELECT COUNT(*) AS n FROM bouquets WHERE studio_id NOT IN (SELECT id FROM studios)").first<number>("n");
    expect(orphans).toBe(0);
    clock = new Date("2026-11-28T10:00:00Z");
  });
});

describe("weights and launch checklist", () => {
  it("weights are saved per studio, validated, and mark the step; the checklist launches after all four steps", async () => {
    const { key } = await create();
    let s = (await (await call("/studio", {}, key)).json()) as { weights: Record<string, number>; onboarding: Record<string, boolean>; launched: boolean };
    expect(s.weights).toEqual({ who: 2, occasion: 3, mood: 2, budget: 3 });
    expect(s.launched).toBe(false);
    expect((await call("/studio/weights", { method: "PUT", body: JSON.stringify({ who: 9, occasion: 1, mood: 1, budget: 1 }) }, key)).status).toBe(422);
    expect((await call("/studio/weights", { method: "PUT", body: JSON.stringify({ who: 1, occasion: 5, mood: 4, budget: 0 }) }, key)).status).toBe(200);
    const [first] = (await studio(key)).bouquets;
    await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify(bouquet) }, key);
    expect((await call("/studio/onboarding", { method: "POST", body: JSON.stringify({ step: "nope" }) }, key)).status).toBe(400);
    for (const step of ["widget", "plan"]) await call("/studio/onboarding", { method: "POST", body: JSON.stringify({ step }) }, key);
    s = (await (await call("/studio", {}, key)).json()) as typeof s;
    expect(s.weights).toEqual({ who: 1, occasion: 5, mood: 4, budget: 0 });
    expect(s.onboarding).toEqual({ bouquets: true, weights: true, widget: true, plan: true });
    expect(s.launched).toBe(true);
  });
  it("one studio's weights do not affect another", async () => {
    const a = await create(); const b = await create();
    await call("/studio/weights", { method: "PUT", body: JSON.stringify({ who: 5, occasion: 0, mood: 0, budget: 0 }) }, a.key);
    const sb = (await (await call("/studio", {}, b.key)).json()) as { weights: Record<string, number> };
    expect(sb.weights).toEqual({ who: 2, occasion: 3, mood: 2, budget: 3 });
  });
});

describe("public widget endpoint", () => {
  it("serves only visible bouquets and weights, with CORS for any site and no internal ids or keys", async () => {
    const { key, publicId } = await create();
    const [first] = (await studio(key)).bouquets;
    await call(`/studio/bouquets/${first!.id}/visibility`, { method: "PATCH", body: JSON.stringify({ hidden: true }) }, key);
    const r = await app.request(`http://x/api/w/${publicId}`, {}, env);
    expect(r.status).toBe(200);
    expect(r.headers.get("access-control-allow-origin")).toBe("*");
    const body = (await r.json()) as { branding: boolean; weights: Record<string, number>; bouquets: Record<string, unknown>[] };
    expect(body.branding).toBe(true);
    expect(body.weights).toMatchObject({ who: 2, occasion: 3 });
    expect(body.bouquets).toHaveLength(7);
    expect(body.bouquets.map((b) => b.name)).not.toContain(first!.name);
    const raw = JSON.stringify(body);
    expect(raw).not.toContain(key);
    expect(Object.keys(body.bouquets[0]!).sort()).toEqual(["catalogId", "description", "image", "moods", "name", "occasions", "price", "who"]);
  });
  it("404 for malformed, unknown and expired studios", async () => {
    const { publicId } = await create();
    expect((await app.request("http://x/api/w/not-an-id", {}, env)).status).toBe(404);
    expect((await app.request(`http://x/api/w/${"a".repeat(12)}`, {}, env)).status).toBe(404);
    clock = new Date("2026-12-06T10:00:00Z");
    expect((await app.request(`http://x/api/w/${publicId}`, {}, env)).status).toBe(404);
    clock = new Date("2026-11-28T10:00:00Z");
  });
});

const subEvent = (id: string, type: string, studioId: string, status: string, app = "dobrana-studio") => ({
  id, type, data: { object: { object: "subscription", id: "sub_1", customer: "cus_1", status, trial_end: 1765000000, metadata: { app, studio_id: studioId } } },
});
const hook = (event: unknown, signature = "valid") =>
  app.request("http://x/api/stripe/webhook", { method: "POST", headers: { "stripe-signature": signature }, body: JSON.stringify(event) }, env);

describe("subscriptions (Stripe test mode, fake adapter)", () => {
  it("checkout parameters: subscription mode, 14-day trial, app metadata, return to the studio", () => {
    const p = checkoutParams({ studioId: "s1", publicId: "p1", customerId: null }, "price_1", "https://studio.test");
    expect(p).toMatchObject({ mode: "subscription", client_reference_id: "s1", metadata: { app: "dobrana-studio", studio_id: "s1" }, line_items: [{ price: "price_1", quantity: 1 }], success_url: "https://studio.test/studio/?plan=ok" });
    expect(p.subscription_data?.trial_period_days).toBe(TRIAL_DAYS);
    expect((p.custom_text?.submit as { message: string }).message).toContain("4242 4242 4242 4242");
    expect(p).not.toHaveProperty("customer");
  });
  it("trialing subscription unlocks Pro (no bouquet limit, no branding); cancellation returns to free and the widget shows at most 8", async () => {
    const { key, publicId } = await create();
    const r = await call("/studio/billing/checkout", { method: "POST" }, key);
    expect(r.status).toBe(200);
    expect(((await r.json()) as { url: string }).url).toMatch(/^https:\/\/checkout\.stripe\.test\//);
    const id = checkouts.at(-1)!.studioId;
    expect((await call("/studio/billing/portal", { method: "POST" }, key)).status).toBe(409);

    expect((await hook(subEvent("evt_a1", "customer.subscription.created", id, "trialing"))).status).toBe(200);
    let s = (await (await call("/studio", {}, key)).json()) as { plan: string; onboarding: { plan: boolean }; subscription: { status: string; portal: boolean } };
    expect(s).toMatchObject({ plan: "pro", onboarding: { plan: true }, subscription: { status: "trialing", portal: true } });
    expect((await call("/studio/bouquets", { method: "POST", body: JSON.stringify(bouquet) }, key)).status).toBe(201);
    let w = (await (await app.request(`http://x/api/w/${publicId}`, {}, env)).json()) as { branding: boolean; bouquets: unknown[] };
    expect(w).toMatchObject({ branding: false });
    expect(w.bouquets).toHaveLength(9);
    expect((await call("/studio/billing/portal", { method: "POST" }, key)).status).toBe(200);
    expect((await call("/studio/billing/checkout", { method: "POST" }, key)).status).toBe(409);

    expect((await hook(subEvent("evt_a2", "customer.subscription.deleted", id, "canceled"))).status).toBe(200);
    s = (await (await call("/studio", {}, key)).json()) as typeof s;
    expect(s.plan).toBe("free");
    w = (await (await app.request(`http://x/api/w/${publicId}`, {}, env)).json()) as typeof w;
    expect(w).toMatchObject({ branding: true });
    expect(w.bouquets).toHaveLength(8);
  });
  it("webhook: bad signature 400, duplicates and other apps' events change nothing", async () => {
    const { key } = await create();
    await call("/studio/billing/checkout", { method: "POST" }, key);
    const id = checkouts.at(-1)!.studioId;
    expect((await hook(subEvent("evt_b1", "customer.subscription.created", id, "active"), "forged")).status).toBe(400);
    expect((await hook(subEvent("evt_b2", "customer.subscription.created", id, "active", "lumi-rezerwacje"))).status).toBe(200);
    expect(((await (await call("/studio", {}, key)).json()) as { plan: string }).plan).toBe("free");
    await hook(subEvent("evt_b3", "customer.subscription.created", id, "active"));
    const dup = await hook(subEvent("evt_b3", "customer.subscription.deleted", id, "canceled"));
    expect(((await dup.json()) as { duplicate?: boolean }).duplicate).toBe(true);
    expect(((await (await call("/studio", {}, key)).json()) as { plan: string }).plan).toBe("pro");
  });
});

describe("widget statistics (Pro)", () => {
  const event = (publicId: string, body: string) => app.request(`http://x/api/w/${publicId}/events`, { method: "POST", headers: { "content-type": "text/plain" }, body }, env);
  it("counts anonymous starts, finishes and wins; ignores junk and unknown bouquets; free plan cannot see them", async () => {
    const { key, publicId } = await create();
    const [first] = (await studio(key)).bouquets;
    for (let i = 0; i < 4; i++) expect((await event(publicId, JSON.stringify({ type: "start" }))).status).toBe(204);
    for (let i = 0; i < 3; i++) await event(publicId, JSON.stringify({ type: "finish", bouquet: first!.name }));
    await event(publicId, JSON.stringify({ type: "finish", bouquet: "Nie ma takiego" }));
    await event(publicId, "not json");
    expect((await event(publicId, JSON.stringify({ type: "start" }))).headers.get("access-control-allow-origin")).toBe("*");
    const free = await call("/studio/stats", {}, key);
    expect(free.status).toBe(403);
    expect(((await free.json()) as { code: string }).code).toBe("plan_required");

    await call("/studio/billing/checkout", { method: "POST" }, key);
    await hook(subEvent("evt_s1", "customer.subscription.created", checkouts.at(-1)!.studioId, "trialing"));
    const r = await call("/studio/stats", {}, key);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ days: 14, starts: 5, finishes: 3, completion: 60, top: [{ bouquet: first!.name, wins: 3 }] });
  });
  it("events for unknown or expired studios are accepted silently and not stored", async () => {
    expect((await event("a".repeat(12), JSON.stringify({ type: "start" }))).status).toBe(204);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM stats_daily WHERE studio_id NOT IN (SELECT id FROM studios)").first<number>("n");
    expect(n).toBe(0);
  });
});

describe("cleanup with subscriptions", () => {
  it("cancels the Stripe subscription of an expired Pro studio before deleting it", async () => {
    const { key } = await create();
    await call("/studio/billing/checkout", { method: "POST" }, key);
    await hook({ ...subEvent("evt_c1", "customer.subscription.created", checkouts.at(-1)!.studioId, "trialing"), data: { object: { ...subEvent("x", "", "", "").data.object, id: "sub_cleanup", status: "trialing", metadata: { app: "dobrana-studio", studio_id: checkouts.at(-1)!.studioId } } } });
    clock = new Date("2026-12-06T10:00:00Z");
    const deps = { now: () => clock, id: () => "x", key: () => "x", publicId: () => "x", billing: () => billing };
    const r = await cleanupExpired(env, deps);
    expect(cancelled).toContain("sub_cleanup");
    expect(r.cancelFailed).toBe(0);
    expect(r.removed).toBeGreaterThan(0);
    clock = new Date("2026-11-28T10:00:00Z");
  });
});

describe("catalogue link to K2 orders", () => {
  it("seeded bouquets keep their Dobrana catalogue id; changing name or price clears it for good (simple, predictable rule)", async () => {
    const { key, publicId } = await create();
    const widget = async () => ((await (await app.request(`http://x/api/w/${publicId}`, {}, env)).json()) as { bouquets: { name: string; catalogId: string | null }[] }).bouquets;
    expect((await widget())[0]!.catalogId).toBe("koralowy-wieczor");
    const [first] = (await studio(key)).bouquets;
    const same = { name: "Koralowy Wieczór", price: 279, description: "", image: GALLERY[0], who: ["partner"], occasions: ["rocznica"], moods: ["romantyczny"] };
    await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify(same) }, key);
    expect((await widget())[0]!.catalogId).toBe("koralowy-wieczor");
    await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify({ ...same, price: 300 }) }, key);
    expect((await widget())[0]!.catalogId).toBeNull();
    await call(`/studio/bouquets/${first!.id}`, { method: "PUT", body: JSON.stringify(same) }, key);
    expect((await widget())[0]!.catalogId).toBeNull();
  });
});
