// Reguły dostawy K2: okna co 2 godziny, „zamów do 14:00, dostarczymy dziś”, limit miejsc, niedziela zamknięta.
// Czas zawsze w strefie Europe/Warsaw (także przy zmianie czasu), niezależnie od strefy serwera.

export const TZ = "Europe/Warsaw";
export const SLOT_STARTS = [10, 12, 14, 16, 18] as const; // początek okna, godzina lokalna
export const SLOT_HOURS = 2;
export const CUTOFF_HOUR = 14; // do tej godziny zamówienie może być dostarczone dziś
export const LEAD_MINUTES = 120; // czas na ułożenie bukietu przed początkiem okna
export const SLOT_CAPACITY = 4; // ile dostaw mieści jedno okno
export const LAST_PLACES = 2; // od ilu wolnych miejsc pokazujemy „ostatnie miejsca”

export type LocalTime = { date: string; hour: number; minute: number; weekday: number }; // weekday: 0 = niedziela

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
});
const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Data i godzina w Warszawie dla chwili `now`. */
export function warsawTime(now: Date): LocalTime {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute), weekday: WEEKDAYS[p.weekday ?? ""] ?? -1 };
}

/** Kolejny dzień kalendarzowy w formacie RRRR-MM-DD (bez zależności od strefy czasowej). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export const isClosed = (date: string): boolean => weekdayOf(date) === 0;

// past: okno już się zaczęło; too_soon: okno w przyszłości, ale nie zdążymy (za mało czasu na bukiet albo po 14:00).
export type SlotStatus = "past" | "too_soon" | "full" | "last" | "free" | "closed";
export type Slot = { id: string; start: number; end: number; status: SlotStatus; left: number };

export const slotId = (date: string, start: number): string => `${date}T${String(start).padStart(2, "0")}`;

/**
 * Okna dostawy dla dnia `date`, widziane w chwili `now`.
 * `booked` to liczba zajętych miejsc w oknie (klucz z `slotId`).
 * Dziś: tylko przed godziną odcięcia i tylko okna zaczynające się co najmniej LEAD_MINUTES po `now`.
 */
export function slotsFor(date: string, now: Date, booked: Readonly<Record<string, number>> = {}): Slot[] {
  const t = warsawTime(now);
  const nowMin = t.hour * 60 + t.minute;
  const isToday = date === t.date;
  const inPast = date < t.date;
  return SLOT_STARTS.map((start) => {
    const id = slotId(date, start);
    const used = Math.max(0, booked[id] ?? 0);
    const left = Math.max(0, SLOT_CAPACITY - used);
    let status: SlotStatus;
    if (isClosed(date)) status = "closed";
    else if (inPast || (isToday && start * 60 <= nowMin)) status = "past";
    else if (isToday && (nowMin >= CUTOFF_HOUR * 60 || start * 60 < nowMin + LEAD_MINUTES)) status = "too_soon";
    else if (left === 0) status = "full";
    else if (left <= LAST_PLACES) status = "last";
    else status = "free";
    return { id, start, end: start + SLOT_HOURS, status, left };
  });
}

export const isBookable = (s: Slot): boolean => s.status === "free" || s.status === "last";

/** Minuty do odcięcia dzisiejszej dostawy albo null, gdy dziś już się nie da (po 14:00, niedziela, brak okien). */
export function minutesToCutoff(now: Date, booked: Readonly<Record<string, number>> = {}): number | null {
  const t = warsawTime(now);
  const left = CUTOFF_HOUR * 60 - (t.hour * 60 + t.minute);
  if (left <= 0) return null;
  return slotsFor(t.date, now, booked).some(isBookable) ? left : null;
}

/** Najbliższe `count` dni z co najmniej jednym wolnym oknem (bez niedziel; dziś tylko, gdy jeszcze się da). */
export function deliveryDays(now: Date, count = 4, booked: Readonly<Record<string, number>> = {}): string[] {
  const out: string[] = [];
  let day = warsawTime(now).date;
  for (let i = 0; out.length < count && i < 31; i++, day = addDays(day, 1)) {
    if (slotsFor(day, now, booked).some(isBookable)) out.push(day);
  }
  return out;
}

/** Walidacja po stronie serwera przy tworzeniu zamówienia: czy to okno da się jeszcze zarezerwować. */
export function canBook(slot: string, now: Date, booked: Readonly<Record<string, number>> = {}): boolean {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2})$/.exec(slot);
  if (!m || !m[1] || !m[2]) return false;
  const s = slotsFor(m[1], now, booked).find((x) => x.start === Number(m[2]));
  return s ? isBookable(s) : false;
}
