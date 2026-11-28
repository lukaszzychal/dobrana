// "Fulfilment" subdomain (K3, florist dashboard) in showcase mode: permission = the unguessable token of your own K2 order.
// Sample orders are derived from the clock; other people's orders are never returned.
import { CATALOG } from "../catalog";
import RECIPES from "../data/recipes.json";
import { orders, type PanelOrder } from "../db/orders";
import { warsawTime } from "../domain/delivery";
import { MINE_PARAM, parseMine } from "../domain/mine";
import { sampleOrders } from "../domain/samples";
import { FLOW, isFlowStatus, NEXT_ACTION, STATUS_LABEL, TOKEN_RE, transition, TRANSITION_MESSAGE, type OrderStatus } from "../domain/status";
import { NOT_FOUND, overLimit, TOO_MANY, type App, type Deps } from "../env";

type Recipe = { items: string[]; size: string; wrap: string };

/** Status view: label, next-button text and stage index (−1 outside the dashboard). */
export const statusView = (status: string) => {
  const inFlow = isFlowStatus(status);
  return { status, label: STATUS_LABEL[status as OrderStatus] ?? status, next: inFlow ? NEXT_ACTION[status] : null, inFlow, step: inFlow ? FLOW.indexOf(status) : -1 };
};
const recipeOf = (bouquetId: string): Recipe | null => {
  const r = (RECIPES as Record<string, unknown>)[bouquetId];
  return r && typeof r === "object" ? (r as Recipe) : null;
};

async function panelView(db: D1Database, o: PanelOrder) {
  const [items, events] = await Promise.all([orders.items(db, o.id), orders.events(db, o.id)]);
  return {
    number: o.number, slot: o.slot_id, ...statusView(o.status),
    items: items.map((i) => ({ id: i.bouquet_id, name: i.name, qty: i.qty, recipe: recipeOf(i.bouquet_id) })),
    card: o.card_note,
    delivery: { name: o.recipient_name, phone: o.recipient_phone, street: o.street, flat: o.flat, zip: o.zip, notes: o.courier_notes, surprise: o.surprise === 1 },
    events,
  };
}

export function registerPanel(app: App, deps: Deps) {
  // Full data of your own order for the florist: what to arrange, card note, delivery, history.
  app.get("/panel/orders/:token", async (c) => {
    const token = c.req.param("token");
    if (!TOKEN_RE.test(token)) return c.json(NOT_FOUND, 404);
    const o = await orders.findForPanel(c.env.DB, token);
    return o ? c.json(await panelView(c.env.DB, o)) : c.json(NOT_FOUND, 404);
  });

  // Day board: samples plus your own orders from the tokens in the link (?t=a,b,c, at most MINE_MAX). Unknown tokens are skipped;
  // with none it is a samples-only preview. A token is only echoed back to whoever sent it (needed to change the status).
  app.get("/panel/board", async (c) => {
    const now = deps.now();
    const samples = sampleOrders(now).map((s) => ({
      number: s.number, slot: s.slot, ...statusView(s.status), sample: true,
      items: [{ id: s.bouquetId, name: CATALOG.get(s.bouquetId)?.name ?? s.bouquetId, qty: s.qty, recipe: recipeOf(s.bouquetId) }],
      card: s.card, delivery: { name: s.to, street: s.street, notes: s.courier ?? null, surprise: s.surprise === true },
    }));
    const db = c.env.DB;
    const found = await Promise.all(parseMine(c.req.query(MINE_PARAM)).map(async (token) => {
      const o = await orders.findForPanel(db, token);
      return o ? { token, ...(await panelView(db, o)) } : null;
    }));
    return c.json({ date: warsawTime(now).date, now: now.toISOString(), samples, mine: found.filter((o) => o !== null) });
  });

  // One-step status change. `seen` = the state the florist saw; conditional write and history in one transaction,
  // so two simultaneous clicks give one transition and the second gets 409 with the current state.
  app.post("/panel/orders/:token/status", async (c) => {
    const token = c.req.param("token");
    if (!TOKEN_RE.test(token)) return c.json(NOT_FOUND, 404);
    if (await overLimit(c.env.STATUS_LIMIT, c)) return c.json(TOO_MANY, 429);
    const body = (await c.req.json().catch(() => null)) as { seen?: unknown; dir?: unknown } | null;
    const dir = body?.dir;
    if (typeof body?.seen !== "string" || (dir !== "forward" && dir !== "back")) return c.json({ error: "Nieprawidłowe żądanie." }, 400);
    const db = c.env.DB;
    const o = await orders.findForPanel(db, token);
    if (!o) return c.json(NOT_FOUND, 404);
    const t = transition(o.status, body.seen, dir);
    if (!t.ok) return c.json({ error: TRANSITION_MESSAGE[t.error], code: t.error, ...statusView(o.status) }, 409);
    const at = deps.now().toISOString();
    if (!(await orders.move(db, o.id, t.from, t.to, dir, at))) {
      const now = (await orders.statusOf(db, o.id)) ?? o.status;
      return c.json({ error: TRANSITION_MESSAGE.stale, code: "stale", ...statusView(now) }, 409);
    }
    const view = statusView(t.to);
    await deps.notify(c.env, { type: "status", token, status: view.status, label: view.label, step: view.step, next: view.next, at }).catch(() => undefined);
    return c.json({ number: o.number, ...view, at });
  });
}
