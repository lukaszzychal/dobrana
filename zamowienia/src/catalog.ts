// Katalog bukietów wspólny z K1 (te same dane, te same ceny). Ceny w K1 są w złotych.
import data from "../../src/data/bouquets.json";

export type Bouquet = { id: string; name: string; priceGr: number };
type Raw = { id: string; name: string; price: number };

export const CATALOG: ReadonlyMap<string, Bouquet> = new Map(
  (data as Raw[]).map((b) => [b.id, { id: b.id, name: b.name, priceGr: Math.round(b.price * 100) }]),
);
