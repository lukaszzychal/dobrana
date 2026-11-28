// K3 status transition rule (florist dashboard). Author's decision 2026-11-26: one step forward
// or one step back (to fix a mistake); unpaid and cancelled orders stay outside the dashboard.

export type OrderStatus = "pending_payment" | "paid" | "preparing" | "on_the_way" | "delivered" | "cancelled";
export type Direction = "forward" | "back";

/** Florist workflow stages, in order. */
export const FLOW = ["paid", "preparing", "on_the_way", "delivered"] as const;
export type FlowStatus = (typeof FLOW)[number];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Czeka na płatność",
  paid: "Opłacone",
  preparing: "Układane",
  on_the_way: "W drodze",
  delivered: "Dostarczone",
  cancelled: "Anulowane",
};

/** Customer-facing labels (status page): the customer's wording, not the workshop's. Single source for server and browser. */
export const CUSTOMER_LABEL: Record<FlowStatus, string> = {
  paid: "Opłacone",
  preparing: "W przygotowaniu",
  on_the_way: "W drodze",
  delivered: "Dostarczone",
};

/** Column headings of the dashboard Board view. */
export const BOARD_COLUMN: Record<FlowStatus, string> = {
  paid: "Do ułożenia",
  preparing: "Układane",
  on_the_way: "W drodze",
  delivered: "Dostarczone",
};

/** Order token (32 hex chars): grants viewing and, in showcase mode, moving your own order. */
export const TOKEN_RE = /^[0-9a-f]{32}$/;

/** Next-button text for a stage (null: end). */
export const NEXT_ACTION: Record<FlowStatus, string | null> = {
  paid: "Zacznij układać",
  preparing: "Wydaj kurierowi",
  on_the_way: "Oznacz jako dostarczone",
  delivered: null,
};

export const isFlowStatus = (s: string): s is FlowStatus => (FLOW as readonly string[]).includes(s);

export type TransitionError = "not_in_flow" | "stale" | "at_end" | "at_start";

/** Messages for a rejected transition (shown to the florist). */
export const TRANSITION_MESSAGE: Record<TransitionError, string> = {
  not_in_flow: "To zamówienie nie jest opłacone albo zostało anulowane.",
  stale: "Status zmienił się w międzyczasie. Pokazujemy aktualny.",
  at_end: "Zamówienie jest już dostarczone.",
  at_start: "To pierwszy etap, nie ma do czego wrócić.",
};
export type Transition = { ok: true; from: FlowStatus; to: FlowStatus } | { ok: false; error: TransitionError };

/**
 * One-step transition. `current` is the state in the database, `seen` is the state the florist saw when clicking.
 * When they differ (a second click, another browser tab) the transition is rejected as "stale",
 * so two quick clicks never skip two stages.
 */
export function transition(current: string, seen: string, dir: Direction): Transition {
  if (!isFlowStatus(current)) return { ok: false, error: "not_in_flow" };
  if (current !== seen) return { ok: false, error: "stale" };
  const i = FLOW.indexOf(current);
  const j = dir === "forward" ? i + 1 : i - 1;
  if (j >= FLOW.length) return { ok: false, error: "at_end" };
  if (j < 0) return { ok: false, error: "at_start" };
  return { ok: true, from: current, to: FLOW[j] as FlowStatus };
}
