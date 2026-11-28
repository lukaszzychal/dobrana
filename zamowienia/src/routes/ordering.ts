// "Ordering" subdomain (K2): zones, delivery days and slots, placing an order with payment, public status.
// Prices and availability are computed only here, never in the browser.
import { CATALOG } from "../catalog";
import { orders } from "../db/orders";
import { canBook, deliveryDays, minutesToCutoff, SLOT_CAPACITY, slotsFor, warsawTime } from "../domain/delivery";
import { orderTotal } from "../domain/money";
import { FLOW, isFlowStatus, TOKEN_RE } from "../domain/status";
import { normalizeZip, zoneFor } from "../domain/zones";
import { NOT_FOUND, overLimit, TOO_MANY, type App, type Deps } from "../env";
import { validateOrder } from "../validate";

export const CHECKOUT_MINUTES = 30; // Stripe minimum for expires_at; after that the slot place returns to the pool
const DELIVERY_DAYS_SHOWN = 4;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Human-readable number: DB-MMDD-XXXXXX (6 chars of the random id; a UNIQUE constraint guards the rest). */
export const orderNumber = (slot: string, id: string) => `DB-${slot.slice(5, 7)}${slot.slice(8, 10)}-${id.replace(/-/g, "").slice(-6).toUpperCase()}`;

export function registerOrdering(app: App, deps: Deps) {
  app.get("/zone", (c) => {
    const zip = normalizeZip(c.req.query("zip") ?? "");
    if (!zip) return c.json({ error: "Nieprawidłowy kod pocztowy." }, 400);
    const zone = zoneFor(zip);
    return zone ? c.json({ zip, zone }) : c.json({ zip, zone: null, message: "Ten kod jest poza strefą dostawy (obsługujemy kody od 00-001 do 04-999)." }, 404);
  });

  app.get("/days", async (c) => {
    const now = deps.now();
    const booked = await orders.bookedFor(c.env.DB, warsawTime(now).date.slice(0, 7));
    return c.json({ days: deliveryDays(now, DELIVERY_DAYS_SHOWN, booked), minutesToCutoff: minutesToCutoff(now, booked) });
  });

  app.get("/slots", async (c) => {
    const date = c.req.query("date") ?? "";
    if (!DATE.test(date)) return c.json({ error: "Nieprawidłowa data." }, 400);
    return c.json({ date, slots: slotsFor(date, deps.now(), await orders.bookedFor(c.env.DB, date)) });
  });

  app.post("/orders", async (c) => {
    if (await overLimit(c.env.ORDER_LIMIT, c)) return c.json(TOO_MANY, 429);
    const v = validateOrder(await c.req.json().catch(() => null));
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

    const db = c.env.DB;
    const now = deps.now();
    if (!canBook(o.slot, now, await orders.bookedFor(db, o.slot.slice(0, 10)))) return c.json({ errors: { slot: "To okno jest już niedostępne. Wybierz inne." } }, 409);
    if (!(await orders.reserveSlot(db, o.slot, SLOT_CAPACITY))) return c.json({ errors: { slot: "Ktoś właśnie zajął ostatnie miejsce w tym oknie. Wybierz inne." } }, 409);

    const id = deps.id();
    const token = deps.token();
    const number = orderNumber(o.slot, id);
    try {
      await orders.insert(db, { id, number, token, slot: o.slot, zone: zone.id, zip: normalizeZip(o.zip) ?? o.zip, recipient: o.recipient, note: o.note, buyer: o.buyer, lines, total, createdAt: now.toISOString() });
    } catch (err) {
      await orders.releaseSlot(db, o.slot);
      throw err;
    }

    // Stripe payment session: amounts from the server, buyer e-mail prefilled.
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
      await orders.cancelPending(db, id);
      return c.json({ error: "Nie udało się rozpocząć płatności. Spróbuj ponownie." }, 502);
    }
    await orders.setSession(db, id, checkout.id);
    return c.json({ number, token, status: "pending_payment", checkoutUrl: checkout.url, ...total }, 201);
  });

  // Public status view by an unguessable token: no phone numbers or full address.
  app.get("/orders/:token", async (c) => {
    const token = c.req.param("token");
    if (!TOKEN_RE.test(token)) return c.json(NOT_FOUND, 404);
    const db = c.env.DB;
    const row = await orders.findPublic(db, token);
    if (!row) return c.json(NOT_FOUND, 404);
    const [items, events] = await Promise.all([orders.items(db, row.id), orders.events(db, row.id)]);
    // Stage times (K3): the latest entry into each reached stage; stepping back drops times of stages no longer reached.
    const reached: readonly string[] = isFlowStatus(row.status) ? FLOW.slice(0, FLOW.indexOf(row.status) + 1) : [];
    const times: Record<string, string> = {};
    for (const e of events) if (reached.includes(e.to_status)) times[e.to_status] = e.at;
    return c.json({ number: row.number, status: row.status, slot: row.slot_id, totalGr: row.total_gr, recipient: row.recipient_name, items: items.map((i) => ({ name: i.name, qty: i.qty })), times });
  });
}
