// Bouquet catalogue from K1 (same data and prices); thumbnails in public/img/<id>.webp.
import raw from "../../../src/data/bouquets.json";

export type Bouquet = { id: string; name: string; price: number; description: string };
export const bouquets: Bouquet[] = (raw as { id: string; name: string; price: number; description: string }[]).map(({ id, name, price, description }) => ({ id, name, price, description }));
import { HUB_URL as SHARED_HUB, stageUrl } from "../../../shared/stages";
export const K1_URL = stageUrl("K1");
export const HUB_URL = SHARED_HUB;
