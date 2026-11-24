// Strefy dostawy po kodzie pocztowym. Dane przykładowe (demo), nie prawdziwy cennik.
// Kwoty w groszach, żeby uniknąć błędów zaokrągleń.

export type Zone = { id: 1 | 2; name: string; areas: string; priceGr: number };

export const ZONES: readonly Zone[] = [
  { id: 1, name: "Strefa 1", areas: "Śródmieście, Mokotów, Ochota, Wola, Żoliborz", priceGr: 1500 },
  { id: 2, name: "Strefa 2", areas: "Praga, Bielany, Ursynów, Wilanów i dalsze dzielnice", priceGr: 2500 },
];

const ZIP = /^(\d{2})-?(\d{3})$/;

/** Kod w formacie 00-000 (myślnik opcjonalny); null dla złego formatu. */
export function normalizeZip(input: string): string | null {
  const m = ZIP.exec(input.trim());
  return m ? `${m[1]}-${m[2]}` : null;
}

/**
 * Strefa dla kodu warszawskiego (00-001 do 04-999). Przykładowy podział po prefiksie:
 * 00-02 → strefa 1, 03-04 → strefa 2. Poza Warszawą: null (w demo brak dostawy i odbioru osobistego).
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
