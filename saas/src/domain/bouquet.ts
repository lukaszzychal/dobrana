// Bouquet input validation for the studio. Tag values come from the K1 matcher (single source of truth);
// images come from the project's Pexels gallery only (uploads are disabled in the demo).
import K1_BOUQUETS from "../../../src/data/bouquets.json";
import { MOODS, OCCASIONS, WHO } from "../../../src/lib/matcher";

/** Pexels photos already used by K1 (docs/CREDITS.md); the demo gallery. */
export const GALLERY: readonly string[] = [...new Set(K1_BOUQUETS.map((b) => b.image))];

export type BouquetInput = {
  name: string; price: number; description: string; image: string;
  who: string[]; occasions: string[]; moods: string[];
};
/** Catalogue id kept only while name and price still match the Dobrana catalogue entry (K2 sells that bouquet). */
export function catalogIdAfterEdit(current: string | null, input: Pick<BouquetInput, "name" | "price">): string | null {
  const entry = current ? K1_BOUQUETS.find((b) => b.id === current) : undefined;
  return entry && entry.name === input.name && entry.price === input.price ? current : null;
}

export type Result<T> = { ok: true; value: T } | { ok: false; errors: Record<string, string> };

const subset = (v: unknown, allowed: readonly string[]) =>
  Array.isArray(v) && v.length > 0 && v.length <= allowed.length && v.every((x) => typeof x === "string" && allowed.includes(x)) && new Set(v).size === v.length;

export function validateBouquet(raw: unknown): Result<BouquetInput> {
  const b = (raw ?? {}) as Record<string, unknown>;
  const errors: Record<string, string> = {};
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (name.length < 2 || name.length > 60) errors.name = "Nazwa: od 2 do 60 znaków.";
  const price = b.price;
  if (typeof price !== "number" || !Number.isInteger(price) || price < 1 || price > 5000) errors.price = "Cena: liczba całkowita od 1 do 5000 zł.";
  const description = typeof b.description === "string" ? b.description.trim() : "";
  if (description.length > 300) errors.description = "Opis: najwyżej 300 znaków.";
  if (typeof b.image !== "string" || !GALLERY.includes(b.image)) errors.image = "Wybierz zdjęcie z galerii.";
  if (!subset(b.who, WHO)) errors.who = "Wybierz, dla kogo jest bukiet.";
  if (!subset(b.occasions, OCCASIONS)) errors.occasions = "Wybierz co najmniej jedną okazję.";
  if (!subset(b.moods, MOODS)) errors.moods = "Wybierz co najmniej jeden nastrój.";
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, value: { name, price: price as number, description, image: b.image as string, who: b.who as string[], occasions: b.occasions as string[], moods: b.moods as string[] } };
}
