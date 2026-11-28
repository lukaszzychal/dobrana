// Bouquet catalogue shared with K1 (same data, same prices). K1 prices are in złoty.
import data from "../../src/data/bouquets.json";

export type Bouquet = { id: string; name: string; priceGr: number };
type Raw = { id: string; name: string; price: number };

export const CATALOG: ReadonlyMap<string, Bouquet> = new Map(
  (data as Raw[]).map((b) => [b.id, { id: b.id, name: b.name, priceGr: Math.round(b.price * 100) }]),
);
