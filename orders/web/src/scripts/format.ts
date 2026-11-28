// Polish date and amount formatting (delivery times are already in Warsaw time).
const WD = ["niedz.", "pon.", "wt.", "śr.", "czw.", "pt.", "sob."];
const dateOf = (d: string) => new Date(`${d}T12:00:00Z`);
export const dayShort = (d: string) => `${WD[dateOf(d).getUTCDay()]} ${d.slice(8, 10)}.${d.slice(5, 7)}`;
export function dayLabel(d: string, today: string, tomorrow: string): string {
  if (d === today) return "Dziś";
  if (d === tomorrow) return "Jutro";
  return (WD[dateOf(d).getUTCDay()] ?? "").replace(/^./, (c) => c.toUpperCase());
}
export const slotLabel = (slot: string) => { const h = Number(slot.slice(11, 13)); return `${dayShort(slot.slice(0, 10))}, ${h}–${h + 2}`; };
export const zl = (gr: number) => `${(gr / 100).toFixed(gr % 100 === 0 ? 0 : 2).replace(".", ",")} zł`;
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
