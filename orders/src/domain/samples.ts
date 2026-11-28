// Dashboard sample orders (K3, showcase mode): derived from the clock with no database writes, so they never need a reset
// and visitors cannot break them. Fictional data (demo): first names, streets without numbers, card notes.
import { addDays, isClosed, SLOT_HOURS, SLOT_STARTS, warsawTime } from "./delivery";
import { FLOW, type FlowStatus } from "./status";

export const STEP_MINUTES = 4; // how often (minutes) a sample order moves to the next stage
const CYCLE = STEP_MINUTES * FLOW.length;

type Template = { key: string; bouquetId: string; qty: number; window: 0 | 1 | 2; /** slot relative to the current one: 0 = now */ to: string; street: string; card: string; surprise?: boolean; courier?: string; offset: number };

const TEMPLATES: readonly Template[] = [
  { key: "01", bouquetId: "koralowy-wieczor", qty: 1, window: 0, to: "Halina", street: "ul. Puławska", card: "Za te wszystkie lata. Kocham.", surprise: true, offset: 4 },
  { key: "02", bouquetId: "biala-karta", qty: 1, window: 0, to: "Tomek", street: "ul. Grójecka", card: "Dziękuję za pomoc przy przeprowadzce.", offset: 0 },
  { key: "03", bouquetId: "polna-laka", qty: 2, window: 1, to: "Zosia", street: "ul. Racławicka", card: "Wszystkiego najlepszego, Zosiu!", courier: "Domofon nie działa, proszę dzwonić.", offset: 9 },
  { key: "04", bouquetId: "mala-wiosna", qty: 1, window: 1, to: "Ewa", street: "ul. Mokotowska", card: "Na dobry początek w nowym mieszkaniu.", offset: 10 },
  { key: "05", bouquetId: "cieply-papier", qty: 1, window: 2, to: "Piotr", street: "ul. Hoża", card: "Dziękuję, że jesteś.", offset: 13 },
  { key: "06", bouquetId: "gesty-ogrod", qty: 1, window: 2, to: "Marta", street: "ul. Wilcza", card: "Gratulacje z okazji obrony!", offset: 6 },
];

export type SampleOrder = Omit<Template, "offset" | "window"> & { number: string; slot: string; status: FlowStatus; sample: true };

/** Sample orders (date and slots relative to Warsaw time) with a stage that depends on the minute; same time = same result. */
export function sampleOrders(now: Date): SampleOrder[] {
  const t = warsawTime(now);
  const minute = t.hour * 60 + t.minute;
  // Sample day and slots are always ahead: the current slot and the next two; after the last slot and on Sunday, the next working day.
  let day = t.date;
  let base = SLOT_STARTS.findIndex((h) => t.hour < h + SLOT_HOURS);
  if (base < 0 || isClosed(day)) { day = addDays(day, 1); base = 0; }
  while (isClosed(day)) day = addDays(day, 1);
  const mmdd = day.slice(5).replace("-", "");
  return TEMPLATES.map(({ offset, window, ...tpl }) => {
    const phase = (minute + offset) % CYCLE;
    const status = FLOW[Math.floor(phase / STEP_MINUTES)] as FlowStatus;
    // Late in the day there are no further slots: samples stay in the last one (never in a past one).
    const hour = SLOT_STARTS[Math.min(base + window, SLOT_STARTS.length - 1)];
    return { ...tpl, number: `DB-${mmdd}-PRZ${tpl.key}`, slot: `${day}T${String(hour).padStart(2, "0")}`, status, sample: true as const };
  });
}
