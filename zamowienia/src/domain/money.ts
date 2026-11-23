// Suma zamówienia liczona po stronie serwera, w groszach.
import type { Zone } from "./zones";

export type Line = { priceGr: number; qty: number };
export const MAX_QTY = 10;

export function orderTotal(lines: readonly Line[], zone: Zone): { itemsGr: number; deliveryGr: number; totalGr: number } {
  if (lines.length === 0) throw new Error("Pusty koszyk");
  for (const l of lines) {
    if (!Number.isInteger(l.priceGr) || l.priceGr <= 0) throw new Error("Nieprawidłowa cena");
    if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY) throw new Error("Nieprawidłowa ilość");
  }
  const itemsGr = lines.reduce((s, l) => s + l.priceGr * l.qty, 0);
  return { itemsGr, deliveryGr: zone.priceGr, totalGr: itemsGr + zone.priceGr };
}

export const formatPln = (gr: number): string => `${(gr / 100).toFixed(gr % 100 === 0 ? 0 : 2).replace(".", ",")} zł`;
