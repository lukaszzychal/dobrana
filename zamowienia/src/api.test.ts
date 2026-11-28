// API tests on a local D1 (Miniflare via Wrangler's getPlatformProxy). The clock is injected so tests do not depend on the time of day.
import { readdirSync, readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import Stripe from "stripe";
import { createApp, type Env } from "./app";
import { stripePayments } from "./payments";
import type { LiveMsg } from "./live";

let env: Env;
let dispose: () => Promise<void>;
let clock = new Date("2026-11-23T11:20:00+01:00"); // Monday 11:20 in Warsaw
let n = 0;
let checkoutFails = false;
const sessions: { orderId: string; email: string; total: number; expiresAt: number }[] = [];
const notified: LiveMsg[] = [];
const SECRETS = { STRIPE_SECRET_KEY: "sk_test_dummy", STRIPE_WEBHOOK_SECRET: "whsec_test_secret", PUBLIC_URL: "https://dobrana-zamowienia.test" };
const app = createApp({
  now: () => clock,
  id: () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`,
  token: () => String(n).padStart(32, "a"),
  // Real signature verification (Stripe SDK), fake session creation (no network or keys).
  payments: (e) => ({
    ...stripePayments(e),
    async createCheckout(i) {
      if (checkoutFails) throw new Error("stripe down");
      sessions.push({ orderId: i.orderId, email: i.email, total: i.lines.reduce((s, l) => s + l.priceGr * l.qty, 0) + i.delivery.priceGr, expiresAt: i.expiresAt });
      return { id: `cs_test_${i.orderId.slice(-4)}`, url: `https://checkout.stripe.test/${i.orderId}` };
    },
  }),
  notify: async (_e, msg) => { notified.push(msg); },
});
const stripe = new Stripe("sk_test_dummy");
const hook = (event: Record<string, unknown>, secret = SECRETS.STRIPE_WEBHOOK_SECRET) => {
  const payload = JSON.stringify({ object: "event", api_version: "2026-01-01", created: 1, livemode: false, pending_webhooks: 1, request: null, ...event });
  const sig = stripe.webhooks.generateTestHeaderString({ payload, secret });
  return call("/stripe/webhook", { method: "POST", headers: { "stripe-signature": sig, "content-type": "application/json" }, body: payload });
};
const sessionEvent = (id: string, type: string, orderId: string, payment_status = "paid") =>
  ({ id, type, data: { object: { object: "checkout.session", id: "cs_test_x", client_reference_id: orderId, metadata: { order_id: orderId }, payment_status } } });
const statusOf = (orderId: string) => env.DB.prepare("SELECT status FROM orders WHERE id = ?1").bind(orderId).first("status");
const usedOf = (slot: string) => env.DB.prepare("SELECT used FROM slot_bookings WHERE slot_id = ?1").bind(slot).first("used");
const call = (path: string, init?: RequestInit) => app.request(`http://x/api${path}`, init, env);
const post = (body: unknown) => call("/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const order = (over: Record<string, unknown> = {}) => ({
  items: [{ bouquetId: "cieply-papier", qty: 1 }], zip: "02-583", slot: "2026-11-23T14",
  recipient: { name: "Mama", phone: "600 100 200", street: "Puławska 12", flat: "4", notes: "domofon 4", surprise: true },
  note: "Wszystkiego dobrego.", buyer: { name: "Jan Kowalski", email: "jan@example.com", phone: "600300400" }, consent: true, ...over,
});

beforeAll(async () => {
  const p = await getPlatformProxy<Env>({ configPath: "wrangler.jsonc", persist: false });
  // Rate limits from wrangler.jsonc are disabled in tests (Miniflare versions count them differently); a separate test covers them with its own counter.
  const { ORDER_LIMIT: _o, STATUS_LIMIT: _s, ...bindings } = p.env;
  env = { ...bindings, ...SECRETS }; dispose = p.dispose;
  for (const f of readdirSync("migrations").filter((n) => n.endsWith(".sql")).sort().map((n) => `migrations/${n}`)) {
    await env.DB.exec(readFileSync(f, "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("--")).join("\n"));
  }
});
afterAll(async () => dispose());
beforeEach(async () => {
  clock = new Date("2026-11-23T11:20:00+01:00");
  checkoutFails = false; sessions.length = 0; notified.length = 0;
  await env.DB.exec("DELETE FROM order_events;\nDELETE FROM order_items;\nDELETE FROM orders;\nDELETE FROM slot_bookings;\nDELETE FROM webhook_events;");
});

describe("API: zones, days and slots", () => {
  it("zone by postcode, postcode outside zones and invalid format", async () => {
    expect(await (await call("/zone?zip=02583")).json()).toMatchObject({ zip: "02-583", zone: { id: 1, priceGr: 1500 } });
    const out = await call("/zone?zip=05-500");
    expect(out.status).toBe(404);
    expect(((await out.json()) as { message: string }).message).not.toMatch(/odbiór osobisty/);
    expect((await call("/zone?zip=abc")).status).toBe(400);
  });
  it("delivery days and countdown to 2 pm", async () => {
    expect(await (await call("/days")).json()).toEqual({ days: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26"], minutesToCutoff: 160 });
  });
  it("slots reflect bookings from the database", async () => {
    await env.DB.prepare("INSERT INTO slot_bookings VALUES ('2026-11-24T10', 3)").run();
    const body = (await (await call("/slots?date=2026-11-24")).json()) as { slots: { start: number; status: string; left: number }[] };
    expect(body.slots[0]).toMatchObject({ start: 10, status: "last", left: 1 });
    expect((await call("/slots?date=zle")).status).toBe(400);
  });
});

describe("API: order", () => {
  it("creates an order with a server-side price and reserves a place", async () => {
    const res = await post(order({ items: [{ bouquetId: "cieply-papier", qty: 2, priceGr: 1 }] }));
    expect(res.status).toBe(201);
    const body = (await res.json()) as { token: string; totalGr: number; status: string; number: string };
    expect(body).toMatchObject({ status: "pending_payment", itemsGr: 37800, deliveryGr: 1500, totalGr: 39300 });
    expect(body.number).toMatch(/^DB-1123-/);
    expect(await env.DB.prepare("SELECT used FROM slot_bookings WHERE slot_id='2026-11-23T14'").first("used")).toBe(1);
    const st = await (await call(`/orders/${body.token}`)).json();
    expect(st).toMatchObject({ status: "pending_payment", slot: "2026-11-23T14", recipient: "Mama", items: [{ name: "Ciepły Papier", qty: 2 }] });
    expect(JSON.stringify(st)).not.toContain("600100200");
  });
  it("returns field errors for invalid data", async () => {
    const res = await post(order({ consent: false, buyer: { name: "J", email: "zly", phone: "12" }, note: "" }));
    expect(res.status).toBe(422);
    expect(Object.keys(((await res.json()) as { errors: object }).errors).sort()).toEqual(["buyerEmail", "buyerName", "buyerPhone", "consent", "note"]);
  });
  it("rejects a postcode outside zones, an unknown bouquet and a past slot", async () => {
    expect((await post(order({ zip: "05-500" }))).status).toBe(422);
    expect((await post(order({ items: [{ bouquetId: "nie-ma", qty: 1 }] }))).status).toBe(422);
    expect((await post(order({ slot: "2026-11-23T12" }))).status).toBe(409);
    clock = new Date("2026-11-23T14:01:00+01:00");
    expect((await post(order({ slot: "2026-11-23T16" }))).status).toBe(409);
  });
  it("race for the last place: only one of two concurrent orders succeeds", async () => {
    await env.DB.prepare("INSERT INTO slot_bookings VALUES ('2026-11-24T10', 3)").run();
    const [a, b] = await Promise.all([post(order({ slot: "2026-11-24T10" })), post(order({ slot: "2026-11-24T10" }))]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await env.DB.prepare("SELECT used FROM slot_bookings WHERE slot_id='2026-11-24T10'").first("used")).toBe(4);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first("n")).toBe(1);
  });
  it("status: invalid and unknown token", async () => {
    expect((await call("/orders/xyz")).status).toBe(404);
    expect((await call(`/orders/${"b".repeat(32)}`)).status).toBe(404);
  });
});

describe("Stripe: payment session and webhook", () => {
  const create = async (slot = "2026-11-24T10") => {
    const r = await post(order({ slot }));
    const b = (await r.json()) as { checkoutUrl: string; token: string };
    const id = (await env.DB.prepare("SELECT id FROM orders WHERE token = ?1").bind(b.token).first("id")) as string;
    return { r, b, id };
  };

  it("an order creates a Checkout session with the server amount, e-mail and 30-minute expiry", async () => {
    const { r, b, id } = await create();
    expect(r.status).toBe(201);
    expect(b.checkoutUrl).toBe(`https://checkout.stripe.test/${id}`);
    expect(sessions).toEqual([{ orderId: id, email: "jan@example.com", total: 20400, expiresAt: Math.floor(clock.getTime() / 1000) + 1800 }]);
    expect(await env.DB.prepare("SELECT stripe_session_id FROM orders WHERE id = ?1").bind(id).first("stripe_session_id")).toMatch(/^cs_test_/);
  });

  it("Stripe error: 502, order cancelled, slot place released", async () => {
    checkoutFails = true;
    const r = await post(order({ slot: "2026-11-24T10" }));
    expect(r.status).toBe(502);
    expect(await usedOf("2026-11-24T10")).toBe(0);
    expect(await env.DB.prepare("SELECT status FROM orders").first("status")).toBe("cancelled");
  });

  it("rejects a missing or invalid signature", async () => {
    expect((await call("/stripe/webhook", { method: "POST", body: "{}" })).status).toBe(400);
    const { id } = await create();
    expect((await hook(sessionEvent("evt_bad", "checkout.session.completed", id), "whsec_inny")).status).toBe(400);
    expect(await statusOf(id)).toBe("pending_payment");
  });

  it("checkout.session.completed (paid) marks the order as paid; a redelivery changes nothing", async () => {
    const { id } = await create();
    expect((await hook(sessionEvent("evt_1", "checkout.session.completed", id))).status).toBe(200);
    expect(await statusOf(id)).toBe("paid");
    const again = await hook(sessionEvent("evt_1", "checkout.session.completed", id));
    expect(await again.json()).toEqual({ received: true, duplicate: true });
    expect(await usedOf("2026-11-24T10")).toBe(1);
    // Status history (K3): one "paid" event despite two deliveries.
    const ev = await env.DB.prepare("SELECT from_status, to_status, direction FROM order_events WHERE order_id = ?1").bind(id).all();
    expect(ev.results).toEqual([{ from_status: "pending_payment", to_status: "paid", direction: "payment" }]);
  });

  it("delayed payment: unpaid first, then async_payment_succeeded", async () => {
    const { id } = await create();
    await hook(sessionEvent("evt_2", "checkout.session.completed", id, "unpaid"));
    expect(await statusOf(id)).toBe("pending_payment");
    await hook(sessionEvent("evt_3", "checkout.session.async_payment_succeeded", id));
    expect(await statusOf(id)).toBe("paid");
  });

  it("expiry or failed payment cancels the order and releases the place, but leaves a paid order alone", async () => {
    const a = await create();
    await hook(sessionEvent("evt_4", "checkout.session.expired", a.id, "unpaid"));
    expect(await statusOf(a.id)).toBe("cancelled");
    expect(await usedOf("2026-11-24T10")).toBe(0);
    const b = await create();
    await hook(sessionEvent("evt_5", "checkout.session.completed", b.id));
    await hook(sessionEvent("evt_6", "checkout.session.async_payment_failed", b.id));
    expect(await statusOf(b.id)).toBe("paid");
    expect(await usedOf("2026-11-24T10")).toBe(1);
  });

  it("unknown events are acknowledged without changes", async () => {
    expect((await hook({ id: "evt_7", type: "customer.created", data: { object: { object: "customer" } } })).status).toBe(200);
  });
});

describe("Florist dashboard (K3): view and status change with a token", () => {
  let k = 0;
  const paidOrder = async () => {
    const r = await post(order({ slot: "2026-11-24T10" }));
    const { token } = (await r.json()) as { token: string };
    const id = (await env.DB.prepare("SELECT id FROM orders WHERE token = ?1").bind(token).first("id")) as string;
    await hook(sessionEvent(`evt_panel_${++k}`, "checkout.session.completed", id));
    return { token, id };
  };
  const move = (token: string, seen: string, dir: string) =>
    call(`/panel/orders/${token}/status`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ seen, dir }) });

  it("florist view: recipe items, card note, full delivery, history", async () => {
    const { token } = await paidOrder();
    const v = (await (await call(`/panel/orders/${token}`)).json()) as Record<string, any>;
    expect(v).toMatchObject({ status: "paid", label: "Opłacone", next: "Zacznij układać", inFlow: true, step: 0, card: "Wszystkiego dobrego." });
    expect(v.items[0]).toMatchObject({ id: "cieply-papier", qty: 1, recipe: { size: expect.any(String) } });
    expect(v.items[0].recipe.items.length).toBeGreaterThan(0);
    expect(v.delivery).toMatchObject({ name: "Mama", phone: "600100200", street: "Puławska 12", flat: "4", surprise: true });
    expect(v.events).toHaveLength(1);
  });

  it("step forward, step back and every change recorded with its direction", async () => {
    const { token, id } = await paidOrder();
    expect(await (await move(token, "paid", "forward")).json()).toMatchObject({ status: "preparing", label: "Układane", next: "Wydaj kurierowi", step: 1 });
    expect(await (await move(token, "preparing", "back")).json()).toMatchObject({ status: "paid", step: 0 });
    expect(await statusOf(id)).toBe("paid");
    const ev = await env.DB.prepare("SELECT to_status, direction FROM order_events WHERE order_id = ?1 ORDER BY id").bind(id).all();
    expect(ev.results).toEqual([{ to_status: "paid", direction: "payment" }, { to_status: "preparing", direction: "forward" }, { to_status: "paid", direction: "back" }]);
  });

  it("a stale click and two simultaneous clicks give one transition (409 with the current state)", async () => {
    const { token, id } = await paidOrder();
    const [a, b] = await Promise.all([move(token, "paid", "forward"), move(token, "paid", "forward")]);
    expect([a.status, b.status].sort()).toEqual([200, 409]);
    expect(await statusOf(id)).toBe("preparing");
    const stale = await move(token, "paid", "forward");
    expect(stale.status).toBe(409);
    expect(await stale.json()).toMatchObject({ code: "stale", status: "preparing" });
  });

  it("bounds: not before Paid, not after Delivered; unpaid orders stay outside the dashboard", async () => {
    const { token } = await paidOrder();
    expect(await (await move(token, "paid", "back")).json()).toMatchObject({ code: "at_start" });
    for (const s of ["paid", "preparing", "on_the_way"]) expect((await move(token, s, "forward")).status).toBe(200);
    expect(await (await move(token, "delivered", "forward")).json()).toMatchObject({ code: "at_end", status: "delivered", next: null });
    const r = await post(order({ slot: "2026-11-24T12" }));
    const unpaid = ((await r.json()) as { token: string }).token;
    expect(await (await move(unpaid, "pending_payment", "forward")).json()).toMatchObject({ code: "not_in_flow" });
  });

  it("invalid token, unknown order and invalid data", async () => {
    const { token } = await paidOrder();
    expect((await call("/panel/orders/xyz")).status).toBe(404);
    expect((await move("f".repeat(32), "paid", "forward")).status).toBe(404);
    expect((await move(token, "paid", "sideways")).status).toBe(400);
    expect((await call(`/panel/orders/${token}/status`, { method: "POST", body: "nie-json" })).status).toBe(400);
  });
});

describe("Live (K3): notifications and connection", () => {
  it("payment and status change notify only with the owner's token", async () => {
    const r = await post(order({ slot: "2026-11-24T10" }));
    const { token } = (await r.json()) as { token: string };
    const id = (await env.DB.prepare("SELECT id FROM orders WHERE token = ?1").bind(token).first("id")) as string;
    await hook(sessionEvent("evt_live_1", "checkout.session.completed", id));
    expect(notified).toEqual([expect.objectContaining({ type: "paid", token })]);
    await call(`/panel/orders/${token}/status`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ seen: "paid", dir: "forward" }) });
    expect(notified[1]).toMatchObject({ type: "status", token, status: "preparing", label: "Układane", step: 1, next: "Wydaj kurierowi" });
    // A redelivered webhook does not send a second "paid".
    await hook(sessionEvent("evt_live_1", "checkout.session.completed", id));
    expect(notified.filter((m) => m.type === "paid")).toHaveLength(1);
  });

  it("/live: requires a WebSocket and an existing token", async () => {
    expect((await call("/live?t=" + "a".repeat(32))).status).toBe(426);
    const ws = { headers: { Upgrade: "websocket" } };
    expect((await call("/live?t=zly", ws)).status).toBe(404);
    expect((await call("/live?t=" + "f".repeat(32), ws)).status).toBe(404);
  });
});

describe("Day board (K3): samples and own orders", () => {
  it("without a token: samples only, with stage and recipe, no phone numbers", async () => {
    const b = (await (await call("/panel/board")).json()) as Record<string, any>;
    expect(b.mine).toEqual([]);
    expect(b.date).toBe("2026-11-23");
    expect(b.samples).toHaveLength(6);
    expect(b.samples[0]).toMatchObject({ sample: true, inFlow: true, items: [expect.objectContaining({ recipe: expect.any(Object) })] });
    expect(JSON.stringify(b.samples)).not.toMatch(/phone/);
  });
  it("with a token: own order with full data; an unknown token acts as a preview", async () => {
    const r = await post(order({ slot: "2026-11-24T10" }));
    const { token } = (await r.json()) as { token: string };
    const b = (await (await call(`/panel/board?t=${token}`)).json()) as Record<string, any>;
    expect(b.mine).toEqual([expect.objectContaining({ token, status: "pending_payment", inFlow: false, delivery: expect.objectContaining({ phone: "600100200" }) })]);
    expect(((await (await call(`/panel/board?t=${"f".repeat(32)}`)).json()) as Record<string, any>).mine).toEqual([]);
  });
  it("several own orders from one browser: all known ones, in link order, unknown and invalid skipped", async () => {
    const tokens: string[] = [];
    for (const slot of ["2026-11-24T10", "2026-11-24T12"]) tokens.push(((await (await post(order({ slot }))).json()) as { token: string }).token);
    const q = [tokens[1], "zly", "f".repeat(32), tokens[0], tokens[1]].join(",");
    const b = (await (await call(`/panel/board?t=${q}`)).json()) as { mine: { token: string; slot: string }[] };
    expect(b.mine.map((m) => m.token)).toEqual([tokens[1], tokens[0]]);
    expect(b.mine.map((m) => m.slot)).toEqual(["2026-11-24T12", "2026-11-24T10"]);
  });
});

describe("Customer status (K3): stage times", () => {
  it("shows times of reached stages; after a step back the time of the dropped stage disappears", async () => {
    const r = await post(order({ slot: "2026-11-24T10" }));
    const { token } = (await r.json()) as { token: string };
    const id = (await env.DB.prepare("SELECT id FROM orders WHERE token = ?1").bind(token).first("id")) as string;
    await hook(sessionEvent("evt_times_1", "checkout.session.completed", id));
    const mv = (seen: string, dir: string) => call(`/panel/orders/${token}/status`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ seen, dir }) });
    await mv("paid", "forward");
    let s = (await (await call(`/orders/${token}`)).json()) as { status: string; times: Record<string, string> };
    expect(s.status).toBe("preparing");
    expect(Object.keys(s.times)).toEqual(["paid", "preparing"]);
    await mv("preparing", "back");
    s = (await (await call(`/orders/${token}`)).json()) as { status: string; times: Record<string, string> };
    expect(Object.keys(s.times)).toEqual(["paid"]);
  });
});

describe("Protection (review 2026-11-27): limits and other apps' events", () => {
  const limiter = (allow: number) => { let n = 0; return { limit: async () => ({ success: ++n <= allow }) } as unknown as RateLimit; };
  it("order limit per address: 429 when exceeded and no place reserved", async () => {
    const limited = { ...env, ORDER_LIMIT: limiter(1) };
    const send = () => app.request("http://x/api/orders", { method: "POST", headers: { "content-type": "application/json", "cf-connecting-ip": "203.0.113.7" }, body: JSON.stringify(order({ slot: "2026-11-24T10" })) }, limited);
    expect((await send()).status).toBe(201);
    const second = await send();
    expect(second.status).toBe(429);
    expect(await usedOf("2026-11-24T10")).toBe(1);
  });
  it("webhook: an event of another app from the sandbox is only recorded", async () => {
    const r = await post(order({ slot: "2026-11-24T10" }));
    const { token } = (await r.json()) as { token: string };
    const id = (await env.DB.prepare("SELECT id FROM orders WHERE token = ?1").bind(token).first("id")) as string;
    const other = { id: "evt_other_app", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: "cs_x", client_reference_id: id, metadata: { order_id: id, app: "lumi-rezerwacje" }, payment_status: "paid" } } };
    expect((await hook(other)).status).toBe(200);
    expect(await statusOf(id)).toBe("pending_payment");
  });
});
