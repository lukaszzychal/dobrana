// K2 delivery rules: 2-hour slots, "order by 2 pm, delivered today", slot capacity, closed on Sundays.
// Time is always Europe/Warsaw (including DST changes), regardless of the server time zone.

export const TZ = "Europe/Warsaw";
export const SLOT_STARTS = [10, 12, 14, 16, 18] as const; // slot start, local hour
export const SLOT_HOURS = 2;
export const CUTOFF_HOUR = 14; // orders before this hour can be delivered today
export const LEAD_MINUTES = 120; // time to arrange a bouquet before the slot starts
export const SLOT_CAPACITY = 4; // deliveries per slot
export const LAST_PLACES = 2; // od ilu wolnych miejsc pokazujemy „ostatnie miejsca”

export type LocalTime = { date: string; hour: number; minute: number; weekday: number }; // weekday: 0 = niedziela

const fmt = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", weekday: "short",
});
const WEEKDAYS: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

/** Warsaw date and hour for the instant `now`. */
export function warsawTime(now: Date): LocalTime {
  const p = Object.fromEntries(fmt.formatToParts(now).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), minute: Number(p.minute), weekday: WEEKDAYS[p.weekday ?? ""] ?? -1 };
}

/** Next calendar day as YYYY-MM-DD (time-zone independent). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}

export const isClosed = (date: string): boolean => weekdayOf(date) === 0;

// past: the slot has started; too_soon: the slot is ahead but we cannot make it (not enough time for the bouquet, or after 2 pm).
export type SlotStatus = "past" | "too_soon" | "full" | "last" | "free" | "closed";
export type Slot = { id: string; start: number; end: number; status: SlotStatus; left: number };

export const slotId = (date: string, start: number): string => `${date}T${String(start).padStart(2, "0")}`;

/**
 * Delivery slots for `date` as seen at the instant `now`.
 * `booked` is the number of taken places per slot (keyed by `slotId`).
 * Today: only before the cut-off hour and only slots starting at least LEAD_MINUTES after `now`.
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

/** Minutes until today's delivery cut-off, or null when today is no longer possible (after 2 pm, Sunday, no slots). */
export function minutesToCutoff(now: Date, booked: Readonly<Record<string, number>> = {}): number | null {
  const t = warsawTime(now);
  const left = CUTOFF_HOUR * 60 - (t.hour * 60 + t.minute);
  if (left <= 0) return null;
  return slotsFor(t.date, now, booked).some(isBookable) ? left : null;
}

/** The next `count` days with at least one free slot (no Sundays; today only while still possible). */
export function deliveryDays(now: Date, count = 4, booked: Readonly<Record<string, number>> = {}): string[] {
  const out: string[] = [];
  let day = warsawTime(now).date;
  for (let i = 0; out.length < count && i < 31; i++, day = addDays(day, 1)) {
    if (slotsFor(day, now, booked).some(isBookable)) out.push(day);
  }
  return out;
}

/** Server-side check when creating an order: can this slot still be booked. */
export function canBook(slot: string, now: Date, booked: Readonly<Record<string, number>> = {}): boolean {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2})$/.exec(slot);
  if (!m || !m[1] || !m[2]) return false;
  const s = slotsFor(m[1], now, booked).find((x) => x.start === Number(m[2]));
  return s ? isBookable(s) : false;
}
