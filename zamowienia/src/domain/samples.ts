// Zamówienia przykładowe panelu (K3, tryb pokazowy): wyliczane z czasu, bez zapisu w bazie, więc nie trzeba ich resetować
// i odwiedzający nie może ich zepsuć. Dane fikcyjne (demo): imiona, ulice bez numerów, bileciki.
import { addDays, isClosed, SLOT_HOURS, SLOT_STARTS, warsawTime } from "./delivery";
import { FLOW, type FlowStatus } from "./status";

export const STEP_MINUTES = 4; // co ile minut przykładowe zamówienie przechodzi do następnego etapu
const CYCLE = STEP_MINUTES * FLOW.length;

type Template = { key: string; bouquetId: string; qty: number; window: 0 | 1 | 2; /** okno względem bieżącego: 0 = teraz */ to: string; street: string; card: string; surprise?: boolean; courier?: string; offset: number };

const TEMPLATES: readonly Template[] = [
  { key: "01", bouquetId: "koralowy-wieczor", qty: 1, window: 0, to: "Halina", street: "ul. Puławska", card: "Za te wszystkie lata. Kocham.", surprise: true, offset: 4 },
  { key: "02", bouquetId: "biala-karta", qty: 1, window: 0, to: "Tomek", street: "ul. Grójecka", card: "Dziękuję za pomoc przy przeprowadzce.", offset: 0 },
  { key: "03", bouquetId: "polna-laka", qty: 2, window: 1, to: "Zosia", street: "ul. Racławicka", card: "Wszystkiego najlepszego, Zosiu!", courier: "Domofon nie działa, proszę dzwonić.", offset: 9 },
  { key: "04", bouquetId: "mala-wiosna", qty: 1, window: 1, to: "Ewa", street: "ul. Mokotowska", card: "Na dobry początek w nowym mieszkaniu.", offset: 10 },
  { key: "05", bouquetId: "cieply-papier", qty: 1, window: 2, to: "Piotr", street: "ul. Hoża", card: "Dziękuję, że jesteś.", offset: 13 },
  { key: "06", bouquetId: "gesty-ogrod", qty: 1, window: 2, to: "Marta", street: "ul. Wilcza", card: "Gratulacje z okazji obrony!", offset: 6 },
];

export type SampleOrder = Omit<Template, "offset" | "window"> & { number: string; slot: string; status: FlowStatus; sample: true };

/** Przykładowe zamówienia (data i okna względem czasu w Warszawie) z etapem zależnym od minuty; ten sam czas = ten sam wynik. */
export function sampleOrders(now: Date): SampleOrder[] {
  const t = warsawTime(now);
  const minute = t.hour * 60 + t.minute;
  // Dzień i okna przykładów zawsze „przed nami”: bieżące okno i dwa następne; po ostatnim oknie i w niedzielę następny dzień roboczy.
  let day = t.date;
  let base = SLOT_STARTS.findIndex((h) => t.hour < h + SLOT_HOURS);
  if (base < 0 || isClosed(day)) { day = addDays(day, 1); base = 0; }
  while (isClosed(day)) day = addDays(day, 1);
  const mmdd = day.slice(5).replace("-", "");
  return TEMPLATES.map(({ offset, window, ...tpl }) => {
    const phase = (minute + offset) % CYCLE;
    const status = FLOW[Math.floor(phase / STEP_MINUTES)] as FlowStatus;
    // Pod koniec dnia kolejne okna nie istnieją: przykłady zostają w ostatnim (nigdy w minionym).
    const hour = SLOT_STARTS[Math.min(base + window, SLOT_STARTS.length - 1)];
    return { ...tpl, number: `DB-${mmdd}-PRZ${tpl.key}`, slot: `${day}T${String(hour).padStart(2, "0")}`, status, sample: true as const };
  });
}
