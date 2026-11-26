// API K2 (Hono na Cloudflare Workers + D1). Ceny i dostępność liczone wyłącznie tutaj, nigdy w przeglądarce.
import { Hono } from "hono";
import { CATALOG } from "./catalog";
import { canBook, deliveryDays, minutesToCutoff, slotsFor, SLOT_CAPACITY, warsawTime } from "./domain/delivery";
import { orderTotal } from "./domain/money";
import { normalizeZip, zoneFor } from "./domain/zones";
import { validateOrder } from "./validate";
import { stripePayments, type Payments, type StripeEnv } from "./payments";
import { sampleOrders } from "./domain/samples";
import { FLOW, NEXT_ACTION, STATUS_LABEL, isFlowStatus, transition, type Direction } from "./domain/status";
import RECIPES from "./data/recipes.json";
import { BOARD_NAME, type Board, type LiveMsg } from "./live";

export type Env = { DB: D1Database; BOARD?: DurableObjectNamespace<Board> } & StripeEnv;
// notify: rozesłanie zmiany na żywo (Durable Object w produkcji, atrapa w testach); błąd nie psuje żądania.
export type Deps = { now: () => Date; id: () => string; token: () => string; payments: (env: Env) => Payments; notify: (env: Env, msg: LiveMsg) => Promise<void> };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TOKEN = /^[0-9a-f]{32}$/;
const randomHex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
const boardNotify = async (env: Env, msg: LiveMsg) => { if (env.BOARD) await env.BOARD.get(env.BOARD.idFromName(BOARD_NAME)).notify(msg); };
export const defaultDeps: Deps = { now: () => new Date(), id: () => crypto.randomUUID(), token: () => randomHex(16), payments: stripePayments, notify: boardNotify };
export const CHECKOUT_MINUTES = 30; // minimum Stripe dla expires_at; po tym czasie okno wraca do puli

const release = (db: D1Database, slot: string) => db.prepare("UPDATE slot_bookings SET used = used - 1 WHERE slot_id = ?1 AND used > 0").bind(slot).run();

/** Anuluje zamówienie oczekujące na płatność i oddaje miejsce w oknie. Bezpieczne przy powtórzeniu (warunek na status). */
async function cancelPending(db: D1Database, orderId: string): Promise<boolean> {
  const row = await db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?1 AND status = 'pending_payment' RETURNING slot_id").bind(orderId).first<{ slot_id: string }>();
  if (!row) return false;
  await release(db, row.slot_id);
  return true;
}

async function bookedFor(db: D1Database, prefix: string): Promise<Record<string, number>> {
  const rows = await db.prepare("SELECT slot_id, used FROM slot_bookings WHERE slot_id LIKE ?1").bind(`${prefix}%`).all<{ slot_id: string; used: number }>();
  return Object.fromEntries(rows.results.map((r) => [r.slot_id, r.used]));
}

export function createApp(deps: Deps = defaultDeps) {
  const app = new Hono<{ Bindings: Env }>().basePath("/api");
  const notFound = { error: "Nie znaleziono zamówienia." };

  app.get("/zone", (c) => {
    const zip = normalizeZip(c.req.query("zip") ?? "");
    if (!zip) return c.json({ error: "Nieprawidłowy kod pocztowy." }, 400);
    const zone = zoneFor(zip);
    return zone ? c.json({ zip, zone }) : c.json({ zip, zone: null, message: "Ten kod jest poza strefą dostawy (obsługujemy kody od 00-001 do 04-999)." }, 404);
  });

  app.get("/days", async (c) => {
    const now = deps.now();
    const today = warsawTime(now).date;
    const booked = await bookedFor(c.env.DB, today.slice(0, 7));
    return c.json({ days: deliveryDays(now, 4, booked), minutesToCutoff: minutesToCutoff(now, booked) });
  });

  app.get("/slots", async (c) => {
    const date = c.req.query("date") ?? "";
    if (!DATE.test(date)) return c.json({ error: "Nieprawidłowa data." }, 400);
    return c.json({ date, slots: slotsFor(date, deps.now(), await bookedFor(c.env.DB, date)) });
  });

  app.post("/orders", async (c) => {
    const body = await c.req.json().catch(() => null);
    const v = validateOrder(body);
    if (!v.ok) return c.json({ errors: v.errors }, 422);
    const o = v.value;
    const zone = zoneFor(o.zip);
    if (!zone) return c.json({ errors: { zip: "Ten kod jest poza strefami dostawy." } }, 422);
    const lines = [];
    for (const it of o.items) {
      const b = CATALOG.get(it.bouquetId);
      if (!b) return c.json({ errors: { items: `Nieznany bukiet: ${it.bouquetId}` } }, 422);
      lines.push({ ...b, qty: it.qty });
    }
    let total;
    try { total = orderTotal(lines, zone); } catch (err) { return c.json({ errors: { items: (err as Error).message } }, 422); }

    const now = deps.now();
    const booked = await bookedFor(c.env.DB, o.slot.slice(0, 10));
    if (!canBook(o.slot, now, booked)) return c.json({ errors: { slot: "To okno jest już niedostępne. Wybierz inne." } }, 409);
    // Atomowa rezerwacja miejsca: jedno polecenie SQL, licznik rośnie tylko poniżej limitu.
    const res = await c.env.DB.prepare(
      "INSERT INTO slot_bookings (slot_id, used) VALUES (?1, 1) ON CONFLICT(slot_id) DO UPDATE SET used = used + 1 WHERE used < ?2",
    ).bind(o.slot, SLOT_CAPACITY).run();
    if (res.meta.changes !== 1) return c.json({ errors: { slot: "Ktoś właśnie zajął ostatnie miejsce w tym oknie. Wybierz inne." } }, 409);

    const id = deps.id();
    const token = deps.token();
    const number = `DB-${o.slot.slice(5, 7)}${o.slot.slice(8, 10)}-${id.replace(/-/g, "").slice(-6).toUpperCase()}`; // 6 znaków losowych; UNIQUE w bazie pilnuje reszty
    try {
      await c.env.DB.batch([
        c.env.DB.prepare(
          "INSERT INTO orders (id, number, token, status, slot_id, zone, zip, recipient_name, recipient_phone, street, flat, courier_notes, surprise, card_note, buyer_name, buyer_email, buyer_phone, items_gr, delivery_gr, total_gr, created_at) VALUES (?1, ?2, ?3, 'pending_payment', ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)",
        ).bind(id, number, token, o.slot, zone.id, normalizeZip(o.zip), o.recipient.name, o.recipient.phone, o.recipient.street, o.recipient.flat ?? null, o.recipient.notes ?? null, o.recipient.surprise ? 1 : 0, o.note, o.buyer.name, o.buyer.email, o.buyer.phone, total.itemsGr, total.deliveryGr, total.totalGr, now.toISOString()),
        ...lines.map((l) => c.env.DB.prepare("INSERT INTO order_items (order_id, bouquet_id, name, price_gr, qty) VALUES (?1, ?2, ?3, ?4, ?5)").bind(id, l.id, l.name, l.priceGr, l.qty)),
      ]);
    } catch (err) {
      await release(c.env.DB, o.slot);
      throw err;
    }

    // Sesja płatności Stripe. Kwoty z serwera; e-mail kupującego wypełniony z góry.
    let checkout: { id: string; url: string };
    try {
      checkout = await deps.payments(c.env).createCheckout({
        orderId: id, number, token, email: o.buyer.email,
        lines: lines.map((l) => ({ name: l.name, priceGr: l.priceGr, qty: l.qty })),
        delivery: { label: `Dostawa, ${zone.name.toLowerCase()}, ${o.slot.slice(0, 10)} ${o.slot.slice(11)}:00`, priceGr: total.deliveryGr },
        expiresAt: Math.floor(now.getTime() / 1000) + CHECKOUT_MINUTES * 60,
      });
    } catch (err) {
      console.error(err);
      await cancelPending(c.env.DB, id);
      return c.json({ error: "Nie udało się rozpocząć płatności. Spróbuj ponownie." }, 502);
    }
    await c.env.DB.prepare("UPDATE orders SET stripe_session_id = ?1 WHERE id = ?2").bind(checkout.id, id).run();
    return c.json({ number, token, status: "pending_payment", checkoutUrl: checkout.url, ...total }, 201);
  });

  // Publiczny podgląd statusu po niezgadywalnym tokenie: bez telefonów i pełnego adresu.
  app.get("/orders/:token", async (c) => {
    const token = c.req.param("token");
    if (!/^[0-9a-f]{32}$/.test(token)) return c.json({ error: "Nie znaleziono zamówienia." }, 404);
    const row = await c.env.DB.prepare("SELECT id, number, status, slot_id, total_gr, recipient_name FROM orders WHERE token = ?1").bind(token).first<{ id: string; number: string; status: string; slot_id: string; total_gr: number; recipient_name: string }>();
    if (!row) return c.json({ error: "Nie znaleziono zamówienia." }, 404);
    const items = await c.env.DB.prepare("SELECT name, qty FROM order_items WHERE order_id = ?1").bind(row.id).all<{ name: string; qty: number }>();
    // Godziny etapów (K3): ostatnie wejście w każdy etap; cofnięcie usuwa godzinę etapów, których już nie ma.
    const ev = await c.env.DB.prepare("SELECT to_status, at FROM order_events WHERE order_id = ?1 ORDER BY id").bind(row.id).all<{ to_status: string; at: string }>();
    const reached = isFlowStatus(row.status) ? FLOW.slice(0, FLOW.indexOf(row.status) + 1) : [];
    const times: Record<string, string> = {};
    for (const e of ev.results) if ((reached as string[]).includes(e.to_status)) times[e.to_status] = e.at;
    return c.json({ number: row.number, status: row.status, slot: row.slot_id, totalGr: row.total_gr, recipient: row.recipient_name, items: items.results, times });
  });

  // Połączenie na żywo (WebSocket) dla panelu i strony statusu: tylko dla istniejącego tokenu, potem przekazanie do Durable Object.
  app.get("/live", async (c) => {
    const token = c.req.query("t") ?? "";
    if (c.req.header("Upgrade") !== "websocket") return c.json({ error: "Oczekiwano połączenia WebSocket." }, 426);
    if (!TOKEN.test(token)) return c.json(notFound, 404);
    const known = await c.env.DB.prepare("SELECT 1 AS ok FROM orders WHERE token = ?1").bind(token).first("ok");
    if (!known) return c.json(notFound, 404);
    if (!c.env.BOARD) return c.json({ error: "Połączenie na żywo jest niedostępne." }, 503);
    return c.env.BOARD.get(c.env.BOARD.idFromName(BOARD_NAME)).fetch(c.req.raw);
  });

  // --- Panel florysty (K3), tryb pokazowy: uprawnienie = niezgadywalny token własnego zamówienia z K2. ---
  type PanelRow = { id: string; number: string; status: string; slot_id: string; recipient_name: string; recipient_phone: string; street: string; flat: string | null; courier_notes: string | null; surprise: number; card_note: string; zip: string };
  const findOrder = (db: D1Database, token: string) =>
    db.prepare("SELECT id, number, status, slot_id, recipient_name, recipient_phone, street, flat, courier_notes, surprise, card_note, zip FROM orders WHERE token = ?1").bind(token).first<PanelRow>();
  const statusView = (status: string) => ({ status, label: STATUS_LABEL[status as keyof typeof STATUS_LABEL] ?? status, next: isFlowStatus(status) ? NEXT_ACTION[status] : null, inFlow: isFlowStatus(status), step: isFlowStatus(status) ? FLOW.indexOf(status) : -1 });

  // Pełne dane zamówienia dla florysty: co ułożyć (skład z przepisu), bilecik, dostawa, historia zmian.
  const recipeOf = (id: string) => { const r = (RECIPES as Record<string, unknown>)[id]; return r && typeof r === "object" ? (r as { items: string[]; size: string; wrap: string }) : null; };
  const panelView = async (db: D1Database, o: PanelRow) => {
    const items = await db.prepare("SELECT bouquet_id, name, qty FROM order_items WHERE order_id = ?1").bind(o.id).all<{ bouquet_id: string; name: string; qty: number }>();
    const events = await db.prepare("SELECT from_status, to_status, direction, at FROM order_events WHERE order_id = ?1 ORDER BY id").bind(o.id).all();
    return {
      number: o.number, slot: o.slot_id, ...statusView(o.status),
      items: items.results.map((i) => ({ id: i.bouquet_id, name: i.name, qty: i.qty, recipe: recipeOf(i.bouquet_id) })),
      card: o.card_note,
      delivery: { name: o.recipient_name, phone: o.recipient_phone, street: o.street, flat: o.flat, zip: o.zip, notes: o.courier_notes, surprise: o.surprise === 1 },
      events: events.results,
    };
  };

  app.get("/panel/orders/:token", async (c) => {
    const token = c.req.param("token");
    if (!TOKEN.test(token)) return c.json(notFound, 404);
    const o = await findOrder(c.env.DB, token);
    if (!o) return c.json(notFound, 404);
    return c.json(await panelView(c.env.DB, o));
  });

  // Tablica dnia w trybie pokazowym: zamówienia przykładowe (wyliczane z czasu) i, z tokenem, własne zamówienie odwiedzającego.
  // Bez tokenu albo z nieznanym tokenem panel działa jako podgląd (same przykłady). Zamówień innych osób nie zwracamy.
  app.get("/panel/board", async (c) => {
    const now = deps.now();
    const samples = sampleOrders(now).map((s) => ({
      number: s.number, slot: s.slot, ...statusView(s.status), sample: true,
      items: [{ id: s.bouquetId, name: CATALOG.get(s.bouquetId)?.name ?? s.bouquetId, qty: s.qty, recipe: recipeOf(s.bouquetId) }],
      card: s.card, delivery: { name: s.to, street: s.street, notes: s.courier ?? null, surprise: s.surprise === true },
    }));
    const token = c.req.query("t") ?? "";
    const o = TOKEN.test(token) ? await findOrder(c.env.DB, token) : null;
    return c.json({ date: warsawTime(now).date, now: now.toISOString(), samples, mine: o ? await panelView(c.env.DB, o) : null });
  });

  // Zmiana statusu o jeden krok (do przodu lub wstecz). `seen` = stan, który widział florysta; zapis warunkowy w bazie,
  // więc dwa kliknięcia naraz dają jedno przejście, a drugie dostaje 409 z aktualnym stanem.
  app.post("/panel/orders/:token/status", async (c) => {
    const token = c.req.param("token");
    if (!TOKEN.test(token)) return c.json(notFound, 404);
    const body = (await c.req.json().catch(() => null)) as { seen?: unknown; dir?: unknown } | null;
    const dir = body?.dir;
    if (typeof body?.seen !== "string" || (dir !== "forward" && dir !== "back")) return c.json({ error: "Nieprawidłowe żądanie." }, 400);
    const db = c.env.DB;
    const o = await findOrder(db, token);
    if (!o) return c.json(notFound, 404);
    const t = transition(o.status, body.seen, dir as Direction);
    const MSG = { not_in_flow: "To zamówienie nie jest opłacone albo zostało anulowane.", stale: "Status zmienił się w międzyczasie. Pokazujemy aktualny.", at_end: "Zamówienie jest już dostarczone.", at_start: "To pierwszy etap, nie ma do czego wrócić." } as const;
    if (!t.ok) return c.json({ error: MSG[t.error], code: t.error, ...statusView(o.status) }, 409);
    const at = deps.now().toISOString();
    const upd = await db.prepare("UPDATE orders SET status = ?1 WHERE id = ?2 AND status = ?3").bind(t.to, o.id, t.from).run();
    if (upd.meta.changes !== 1) {
      const now = (await db.prepare("SELECT status FROM orders WHERE id = ?1").bind(o.id).first<string>("status")) ?? o.status;
      return c.json({ error: MSG.stale, code: "stale", ...statusView(now) }, 409);
    }
    await db.prepare("INSERT INTO order_events (order_id, from_status, to_status, direction, at) VALUES (?1, ?2, ?3, ?4, ?5)").bind(o.id, t.from, t.to, dir, at).run();
    const view = statusView(t.to);
    await deps.notify(c.env, { type: "status", token, status: view.status, label: view.label, step: view.step, next: view.next, at }).catch(() => undefined);
    return c.json({ number: o.number, ...view, at });
  });

  // Webhook Stripe: podpis weryfikowany na surowej treści; każde zdarzenie obsłużone najwyżej raz.
  app.post("/stripe/webhook", async (c) => {
    const signature = c.req.header("stripe-signature");
    if (!signature) return c.json({ error: "Brak podpisu." }, 400);
    const payload = await c.req.text();
    let event;
    try {
      event = await deps.payments(c.env).verifyEvent(payload, signature);
    } catch {
      return c.json({ error: "Nieprawidłowy podpis." }, 400);
    }
    const db = c.env.DB;
    if (await db.prepare("SELECT 1 FROM webhook_events WHERE id = ?1").bind(event.id).first()) return c.json({ received: true, duplicate: true });

    if (event.type.startsWith("checkout.session.")) {
      const s = event.data.object as { client_reference_id?: string | null; metadata?: Record<string, string> | null; payment_status?: string };
      const orderId = s.client_reference_id ?? s.metadata?.order_id;
      if (orderId) {
        const paid = (event.type === "checkout.session.completed" && (s.payment_status === "paid" || s.payment_status === "no_payment_required"))
          || event.type === "checkout.session.async_payment_succeeded";
        if (paid) {
          const at = deps.now().toISOString();
          const upd = await db.prepare("UPDATE orders SET status = 'paid', paid_at = ?1 WHERE id = ?2 AND status = 'pending_payment'").bind(at, orderId).run();
          // Historia statusów (K3): opłacenie jako pierwsze zdarzenie, tylko przy faktycznej zmianie.
          if (upd.meta.changes === 1) {
            await db.prepare("INSERT INTO order_events (order_id, from_status, to_status, direction, at) VALUES (?1, 'pending_payment', 'paid', 'payment', ?2)").bind(orderId, at).run();
            const o = await db.prepare("SELECT token, number FROM orders WHERE id = ?1").bind(orderId).first<{ token: string; number: string }>();
            if (o) await deps.notify(c.env, { type: "paid", token: o.token, number: o.number, at }).catch(() => undefined);
          }
        } else if (event.type === "checkout.session.expired" || event.type === "checkout.session.async_payment_failed") {
          await cancelPending(db, orderId);
        }
        // checkout.session.completed z payment_status „unpaid” (płatność z opóźnieniem): czekamy na async_payment_*.
      }
    }
    await db.prepare("INSERT INTO webhook_events (id, type, received_at) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO NOTHING").bind(event.id, event.type, deps.now().toISOString()).run();
    return c.json({ received: true });
  });

  app.notFound((c) => c.json({ error: "Nie ma takiego adresu." }, 404));
  app.onError((err, c) => { console.error(err); return c.json({ error: "Błąd serwera. Spróbuj ponownie." }, 500); });
  return app;
}
