// Bouquet catalogue from K1 (same data and prices); thumbnails in public/img/<id>.webp.
import raw from "../../../src/data/bouquets.json";

export type Bouquet = { id: string; name: string; price: number; description: string };
export const bouquets: Bouquet[] = (raw as { id: string; name: string; price: number; description: string }[]).map(({ id, name, price, description }) => ({ id, name, price, description }));
export const K1_URL = "https://dobrana-wizytowka.lukaszzychal.dev/";
export const HUB_URL = "https://dobrana.lukaszzychal.dev/";
