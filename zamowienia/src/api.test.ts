// Testy API na lokalnej D1 (Miniflare przez getPlatformProxy z Wranglera). Zegar podstawiony, żeby testy nie zależały od godziny.
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { getPlatformProxy } from "wrangler";
import { createApp, type Env } from "./app";

let env: Env;
let dispose: () => Promise<void>;
let clock = new Date("2026-11-23T11:20:00+01:00"); // poniedziałek 11:20 w Warszawie
let n = 0;
const app = createApp({ now: () => clock, id: () => `00000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, token: () => String(n).padStart(32, "a") });
const call = (path: string, init?: RequestInit) => app.request(`http://x/api${path}`, init, env);
const post = (body: unknown) => call("/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

const order = (over: Record<string, unknown> = {}) => ({
  items: [{ bouquetId: "cieply-papier", qty: 1 }], zip: "02-583", slot: "2026-11-23T14",
  recipient: { name: "Mama", phone: "600 100 200", street: "Puławska 12", flat: "4", notes: "domofon 4", surprise: true },
  note: "Wszystkiego dobrego.", buyer: { name: "Jan Kowalski", email: "jan@example.com", phone: "600300400" }, consent: true, ...over,
});

beforeAll(async () => {
  const p = await getPlatformProxy<Env>({ configPath: "wrangler.jsonc", persist: false });
  env = p.env; dispose = p.dispose;
  const sql = readFileSync("migrations/0001_init.sql", "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("--")).join("\n");
  await env.DB.exec(sql);
});
afterAll(async () => dispose());
beforeEach(async () => {
  clock = new Date("2026-11-23T11:20:00+01:00");
  await env.DB.exec("DELETE FROM order_items;\nDELETE FROM orders;\nDELETE FROM slot_bookings;");
});

describe("API: strefy, dni i okna", () => {
  it("strefa po kodzie, kod spoza stref i zły format", async () => {
    expect(await (await call("/zone?zip=02583")).json()).toMatchObject({ zip: "02-583", zone: { id: 1, priceGr: 1500 } });
    expect((await call("/zone?zip=05-500")).status).toBe(404);
    expect((await call("/zone?zip=abc")).status).toBe(400);
  });
  it("dni dostawy i odliczanie do 14:00", async () => {
    expect(await (await call("/days")).json()).toEqual({ days: ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26"], minutesToCutoff: 160 });
  });
  it("okna uwzględniają zajętość z bazy", async () => {
    await env.DB.prepare("INSERT INTO slot_bookings VALUES ('2026-11-24T10', 3)").run();
    const body = (await (await call("/slots?date=2026-11-24")).json()) as { slots: { start: number; status: string; left: number }[] };
    expect(body.slots[0]).toMatchObject({ start: 10, status: "last", left: 1 });
    expect((await call("/slots?date=zle")).status).toBe(400);
  });
});

describe("API: zamówienie", () => {
  it("tworzy zamówienie z ceną policzoną na serwerze i rezerwuje miejsce", async () => {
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
  it("zwraca błędy pól dla złych danych", async () => {
    const res = await post(order({ consent: false, buyer: { name: "J", email: "zly", phone: "12" }, note: "" }));
    expect(res.status).toBe(422);
    expect(Object.keys(((await res.json()) as { errors: object }).errors).sort()).toEqual(["buyerEmail", "buyerName", "buyerPhone", "consent", "note"]);
  });
  it("odrzuca kod spoza stref, nieznany bukiet i minione okno", async () => {
    expect((await post(order({ zip: "05-500" }))).status).toBe(422);
    expect((await post(order({ items: [{ bouquetId: "nie-ma", qty: 1 }] }))).status).toBe(422);
    expect((await post(order({ slot: "2026-11-23T12" }))).status).toBe(409);
    clock = new Date("2026-11-23T14:01:00+01:00");
    expect((await post(order({ slot: "2026-11-23T16" }))).status).toBe(409);
  });
  it("wyścig o ostatnie miejsce: tylko jedno z dwóch równoczesnych zamówień przechodzi", async () => {
    await env.DB.prepare("INSERT INTO slot_bookings VALUES ('2026-11-24T10', 3)").run();
    const [a, b] = await Promise.all([post(order({ slot: "2026-11-24T10" })), post(order({ slot: "2026-11-24T10" }))]);
    expect([a.status, b.status].sort()).toEqual([201, 409]);
    expect(await env.DB.prepare("SELECT used FROM slot_bookings WHERE slot_id='2026-11-24T10'").first("used")).toBe(4);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM orders").first("n")).toBe(1);
  });
  it("status: zły i nieistniejący token", async () => {
    expect((await call("/orders/xyz")).status).toBe(404);
    expect((await call(`/orders/${"b".repeat(32)}`)).status).toBe(404);
  });
});
