// Status zamówienia po powrocie z płatności. Stan zawsze z API, nigdy z samego adresu powrotu.
import { esc, slotLabel, zl } from "./format";

type Order = { number: string; status: string; slot: string; totalGr: number; recipient: string; items: { name: string; qty: number }[] };
const box = document.getElementById("status")!;
const params = new URLSearchParams(location.search);
const token = params.get("t") ?? "";
const back = params.get("platnosc");

const STEPS: [string, string][] = [["paid", "Opłacone"], ["preparing", "W przygotowaniu"], ["on_the_way", "W drodze"], ["delivered", "Dostarczone"]];

function render(o: Order) {
  const idx = STEPS.findIndex(([s]) => s === o.status);
  const head = o.status === "pending_payment"
    ? (back === "anulowana" ? "Płatność przerwana." : "Czekamy na potwierdzenie płatności…")
    : o.status === "cancelled" ? "Zamówienie anulowane." : "Dziękujemy. Florysta już układa Twój bukiet.";
  const note = o.status === "pending_payment" && back === "anulowana"
    ? `<p class="hint">Nic nie zostało pobrane. Okno dostawy trzymamy jeszcze przez chwilę; możesz <a href="/">zamówić ponownie</a>.</p>`
    : o.status === "cancelled" ? `<p class="hint">Płatność nie została dokończona, więc zwolniliśmy okno dostawy. <a href="/">Zamów ponownie</a>.</p>` : "";
  const list = idx >= 0 ? `<ol>${STEPS.map(([, label], i) => `<li class="${i < idx ? "done" : i === idx ? (idx === 0 ? "done" : "now") : ""}${i === 1 && idx === 0 ? " now" : ""}"><b>${label}</b><span>${i === 2 ? slotLabel(o.slot) : ""}</span></li>`).join("")}</ol>` : "";
  box.innerHTML = `<p class="label">Zamówienie ${esc(o.number)}</p><h1 style="font-size:32px;line-height:38px;margin-top:8px">${head}</h1>${note}${list}` +
    `<div style="border-top:1px solid var(--rule);margin-top:12px;padding-top:12px">${o.items.map((i) => `<div class="line"><span>${esc(i.name)} × ${i.qty}</span></div>`).join("")}<div class="line sum"><span>Razem</span><span>${zl(o.totalGr)}</span></div><p class="hint">Dla: ${esc(o.recipient)} · dostawa ${slotLabel(o.slot)}</p></div>` +
    `<p class="hint" style="margin-top:10px">Ten link pokazuje aktualny stan zamówienia. Zapisz go albo wróć tu później.</p>`;
}

async function load(attempt = 0) {
  if (!/^[0-9a-f]{32}$/.test(token)) { box.innerHTML = `<h1 style="font-size:28px">Nie znaleziono zamówienia.</h1><p><a href="/">Wróć do bukietów</a></p>`; return; }
  const r = await fetch(`/api/orders/${token}`);
  if (!r.ok) { box.innerHTML = `<h1 style="font-size:28px">Nie znaleziono zamówienia.</h1><p><a href="/">Wróć do bukietów</a></p>`; return; }
  const o = (await r.json()) as Order;
  render(o);
  // Webhook Stripe może dojść kilka sekund po powrocie: odpytujemy przez ok. 30 s.
  if (o.status === "pending_payment" && back === "ok" && attempt < 15) setTimeout(() => void load(attempt + 1), 2000);
}
void load();
