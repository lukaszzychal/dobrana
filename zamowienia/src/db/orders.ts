// Zapytania o zamówienia (D1) w jednym miejscu: trasy nie piszą SQL. Zapisy, które muszą iść razem, idą w jednej
// transakcji (`batch`), a warunki w SQL (`WHERE status = …`) chronią przed wyścigami i powtórzeniami.
import type { Direction, FlowStatus } from "../domain/status";

export type PublicOrder = { id: string; number: string; status: string; slot_id: string; total_gr: number; recipient_name: string };
export type PanelOrder = {
  id: string; number: string; status: string; slot_id: string; recipient_name: string; recipient_phone: string;
  street: string; flat: string | null; courier_notes: string | null; surprise: number; card_note: string; zip: string;
};
export type OrderEvent = { from_status: string; to_status: string; direction: string; at: string };
export type NewOrder = {
  id: string; number: string; token: string; slot: string; zone: number; zip: string;
  recipient: { name: string; phone: string; street: string; flat?: string; notes?: string; surprise: boolean };
  note: string; buyer: { name: string; email: string; phone: string };
  lines: { id: string; name: string; priceGr: number; qty: number }[];
  total: { itemsGr: number; deliveryGr: number; totalGr: number };
  createdAt: string;
};

const INSERT_EVENT_IF_CHANGED =
  "INSERT INTO order_events (order_id, from_status, to_status, direction, at) SELECT ?1, ?2, ?3, ?4, ?5 WHERE changes() = 1";

export const orders = {
  // --- Okna dostawy ---
  async bookedFor(db: D1Database, prefix: string): Promise<Record<string, number>> {
    const rows = await db.prepare("SELECT slot_id, used FROM slot_bookings WHERE slot_id LIKE ?1").bind(`${prefix}%`).all<{ slot_id: string; used: number }>();
    return Object.fromEntries(rows.results.map((r) => [r.slot_id, r.used]));
  },
  /** Atomowa rezerwacja: licznik rośnie tylko poniżej limitu (jedno polecenie SQL). */
  async reserveSlot(db: D1Database, slot: string, capacity: number): Promise<boolean> {
    const res = await db.prepare("INSERT INTO slot_bookings (slot_id, used) VALUES (?1, 1) ON CONFLICT(slot_id) DO UPDATE SET used = used + 1 WHERE used < ?2").bind(slot, capacity).run();
    return res.meta.changes === 1;
  },
  releaseSlot: (db: D1Database, slot: string) => db.prepare("UPDATE slot_bookings SET used = used - 1 WHERE slot_id = ?1 AND used > 0").bind(slot).run(),

  // --- Zamawianie ---
  async insert(db: D1Database, o: NewOrder): Promise<void> {
    await db.batch([
      db.prepare(
        "INSERT INTO orders (id, number, token, status, slot_id, zone, zip, recipient_name, recipient_phone, street, flat, courier_notes, surprise, card_note, buyer_name, buyer_email, buyer_phone, items_gr, delivery_gr, total_gr, created_at) VALUES (?1, ?2, ?3, 'pending_payment', ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20)",
      ).bind(o.id, o.number, o.token, o.slot, o.zone, o.zip, o.recipient.name, o.recipient.phone, o.recipient.street, o.recipient.flat ?? null, o.recipient.notes ?? null, o.recipient.surprise ? 1 : 0, o.note, o.buyer.name, o.buyer.email, o.buyer.phone, o.total.itemsGr, o.total.deliveryGr, o.total.totalGr, o.createdAt),
      ...o.lines.map((l) => db.prepare("INSERT INTO order_items (order_id, bouquet_id, name, price_gr, qty) VALUES (?1, ?2, ?3, ?4, ?5)").bind(o.id, l.id, l.name, l.priceGr, l.qty)),
    ]);
  },
  setSession: (db: D1Database, id: string, sessionId: string) => db.prepare("UPDATE orders SET stripe_session_id = ?1 WHERE id = ?2").bind(sessionId, id).run(),

  // --- Odczyt po tokenie ---
  findPublic: (db: D1Database, token: string) =>
    db.prepare("SELECT id, number, status, slot_id, total_gr, recipient_name FROM orders WHERE token = ?1").bind(token).first<PublicOrder>(),
  findForPanel: (db: D1Database, token: string) =>
    db.prepare("SELECT id, number, status, slot_id, recipient_name, recipient_phone, street, flat, courier_notes, surprise, card_note, zip FROM orders WHERE token = ?1").bind(token).first<PanelOrder>(),
  exists: async (db: D1Database, token: string) => (await db.prepare("SELECT 1 AS ok FROM orders WHERE token = ?1").bind(token).first("ok")) !== null,
  items: async (db: D1Database, orderId: string) =>
    (await db.prepare("SELECT bouquet_id, name, qty FROM order_items WHERE order_id = ?1").bind(orderId).all<{ bouquet_id: string; name: string; qty: number }>()).results,
  events: async (db: D1Database, orderId: string) =>
    (await db.prepare("SELECT from_status, to_status, direction, at FROM order_events WHERE order_id = ?1 ORDER BY id").bind(orderId).all<OrderEvent>()).results,
  statusOf: (db: D1Database, orderId: string) => db.prepare("SELECT status FROM orders WHERE id = ?1").bind(orderId).first<string>("status"),
  tokenAndNumber: (db: D1Database, orderId: string) => db.prepare("SELECT token, number FROM orders WHERE id = ?1").bind(orderId).first<{ token: string; number: string }>(),

  // --- Zmiany statusu (status i historia w jednej transakcji) ---
  /** Przejście o krok; false, gdy ktoś zmienił status w międzyczasie (warunek na status „from”). */
  async move(db: D1Database, id: string, from: FlowStatus, to: FlowStatus, dir: Direction, at: string): Promise<boolean> {
    const [upd] = await db.batch([
      db.prepare("UPDATE orders SET status = ?1 WHERE id = ?2 AND status = ?3").bind(to, id, from),
      db.prepare(INSERT_EVENT_IF_CHANGED).bind(id, from, to, dir, at),
    ]);
    return upd?.meta.changes === 1;
  },
  /** Opłacenie (webhook Stripe); true tylko przy faktycznej zmianie, więc powtórzone zdarzenie nic nie robi. */
  async markPaid(db: D1Database, id: string, at: string): Promise<boolean> {
    const [upd] = await db.batch([
      db.prepare("UPDATE orders SET status = 'paid', paid_at = ?1 WHERE id = ?2 AND status = 'pending_payment'").bind(at, id),
      db.prepare(INSERT_EVENT_IF_CHANGED).bind(id, "pending_payment", "paid", "payment", at),
    ]);
    return upd?.meta.changes === 1;
  },
  /** Anulowanie nieopłaconego i zwrot miejsca w oknie; bezpieczne przy powtórzeniu. */
  async cancelPending(db: D1Database, id: string): Promise<boolean> {
    const row = await db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?1 AND status = 'pending_payment' RETURNING slot_id").bind(id).first<{ slot_id: string }>();
    if (!row) return false;
    await orders.releaseSlot(db, row.slot_id);
    return true;
  },

  // --- Webhook: każde zdarzenie najwyżej raz ---
  seenEvent: async (db: D1Database, eventId: string) => (await db.prepare("SELECT 1 AS ok FROM webhook_events WHERE id = ?1").bind(eventId).first("ok")) !== null,
  recordEvent: (db: D1Database, eventId: string, type: string, at: string) =>
    db.prepare("INSERT INTO webhook_events (id, type, received_at) VALUES (?1, ?2, ?3) ON CONFLICT(id) DO NOTHING").bind(eventId, type, at).run(),
};
