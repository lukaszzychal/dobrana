// Reguła przejść statusów K3 (panel florysty). Decyzja autora 2026-11-26: o jeden krok do przodu
// albo o jeden krok wstecz (poprawka pomyłki); zamówienia nieopłacone i anulowane są poza panelem.

export type OrderStatus = "pending_payment" | "paid" | "preparing" | "on_the_way" | "delivered" | "cancelled";
export type Direction = "forward" | "back";

/** Etapy pracy florysty, w kolejności. */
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

/** Tekst przycisku „dalej” dla danego etapu (null: koniec). */
export const NEXT_ACTION: Record<FlowStatus, string | null> = {
  paid: "Zacznij układać",
  preparing: "Wydaj kurierowi",
  on_the_way: "Oznacz jako dostarczone",
  delivered: null,
};

export const isFlowStatus = (s: string): s is FlowStatus => (FLOW as readonly string[]).includes(s);

export type TransitionError = "not_in_flow" | "stale" | "at_end" | "at_start";
export type Transition = { ok: true; from: FlowStatus; to: FlowStatus } | { ok: false; error: TransitionError };

/**
 * Przejście o jeden krok. `current` to stan w bazie, `seen` to stan, który widział florysta, klikając.
 * Gdy się różnią (drugie kliknięcie, inna karta przeglądarki), przejście jest odrzucane jako „stale”,
 * więc dwa szybkie kliknięcia nie przeskoczą o dwa etapy.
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
