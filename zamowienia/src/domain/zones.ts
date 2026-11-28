// Delivery zones by postcode. Sample data (demo), not a real price list.
// Amounts in grosze to avoid rounding errors.

export type Zone = { id: 1 | 2; name: string; areas: string; priceGr: number };

export const ZONES: readonly Zone[] = [
  { id: 1, name: "Strefa 1", areas: "Śródmieście, Mokotów, Ochota, Wola, Żoliborz", priceGr: 1500 },
  { id: 2, name: "Strefa 2", areas: "Praga, Bielany, Ursynów, Wilanów i dalsze dzielnice", priceGr: 2500 },
];

const ZIP = /^(\d{2})-?(\d{3})$/;

/** Postcode in the 00-000 format (dash optional); null for an invalid format. */
export function normalizeZip(input: string): string | null {
  const m = ZIP.exec(input.trim());
  return m ? `${m[1]}-${m[2]}` : null;
}

/**
 * Zone for a Warsaw postcode (00-001 to 04-999). Sample split by prefix:
 * 00-02 → zone 1, 03-04 → zone 2. Outside Warsaw: null (the demo has no delivery or pickup there).
 */
export function zoneFor(input: string): Zone | null {
  const zip = normalizeZip(input);
  if (!zip) return null;
  const prefix = Number(zip.slice(0, 2));
  if (zip === "00-000") return null;
  if (prefix <= 2) return ZONES[0] ?? null;
  if (prefix <= 4) return ZONES[1] ?? null;
  return null;
}
