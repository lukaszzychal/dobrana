// Order status (K2 + K3). State always comes from the API, never from the return URL alone.
// K3: live changes via WebSocket (/api/live) when the florist moves the order; polling stays as a fallback.
import { confirmationEmail } from "../../../src/domain/email";
import { MINE_PARAM, parseMine } from "../../../src/domain/mine";
import { CUSTOMER_LABEL, FLOW, TOKEN_RE } from "../../../src/domain/status";
import { esc, slotLabel, zl } from "./format";

type Order = { number: string; status: string; slot: string; totalGr: number; recipient: string; items: { name: string; qty: number }[]; times?: Record<string, string> };
const box = document.getElementById("status")!;
const say = document.getElementById("statusAnnounce");
const params = new URLSearchParams(location.search);
const token = params.get("t") ?? "";
const back = params.get("platnosc");

const STEPS: [string, string][] = FLOW.map((s) => [s, CUSTOMER_LABEL[s]]);
const HEAD: Record<string, string> = {
  paid: "Dziękujemy. Zamówienie przyjęte.",
  preparing: "Florysta układa Twój bukiet.",
  on_the_way: "Bukiet jest w drodze.",
  delivered: "Dostarczone. Dziękujemy!",
};
// Your orders from this browser (newest first): the dashboard link passes all of them,
// because the dashboard runs on another domain and cannot see this page's storage.
const MINE_KEY = "dobrana-moje";
const mine = (() => {
  let saved: unknown[] = [];
  try { saved = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]") as unknown[]; } catch { /* prywatne okno */ }
  const list = parseMine([token, ...(Array.isArray(saved) ? saved : [])]);
  try { localStorage.setItem(MINE_KEY, JSON.stringify(list)); } catch { /* no storage: the link still passes this order */ }
  return list;
})();
// Florist dashboard (K3) on its own domain in production; locally the /panel/ path of the same Worker.
const panelUrl = () =>
  (location.hostname === "dobrana-zamowienia.lukaszzychal.dev" ? "https://dobrana-panel.lukaszzychal.dev/" : "/panel/") + `?${MINE_PARAM}=${mine.join(",")}`;
const statusUrl = () => `${location.origin}/zamowienie/?t=${token}`;
const hhmm = (iso?: string) => (iso ? new Intl.DateTimeFormat("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(iso)) : "");

let current: Order | null = null;
let liveState: "on" | "off" | "" = "";

function render(o: Order, fresh = "") {
  const idx = STEPS.findIndex(([s]) => s === o.status);
  const head = o.status === "pending_payment"
    ? (back === "anulowana" ? "Płatność przerwana." : "Czekamy na potwierdzenie płatności…")
    : o.status === "cancelled" ? "Zamówienie anulowane." : HEAD[o.status] ?? "";
  const note = o.status === "pending_payment" && back === "anulowana"
    ? `<p class="hint">Nic nie zostało pobrane. Okno dostawy trzymamy jeszcze przez chwilę; możesz <a href="/">zamówić ponownie</a>.</p>`
    : o.status === "cancelled" ? `<p class="hint">Płatność nie została dokończona, więc zwolniliśmy okno dostawy. <a href="/">Zamów ponownie</a>.</p>` : "";
  const list = idx >= 0 ? `<ol>${STEPS.map(([s, label], i) => {
    const when = o.times?.[s] ? hhmm(o.times[s]) : i === 2 && idx < 2 ? slotLabel(o.slot) : "";
    return `<li class="${i < idx ? "done" : i === idx ? (i === STEPS.length - 1 ? "done" : "now") : ""}"><b>${label}</b><span>${esc(when)}</span></li>`;
  }).join("")}</ol>` : "";
  const live = idx >= 0 && liveState ? `<span class="live-dot" data-state="${liveState}"><i aria-hidden="true"></i>${liveState === "on" ? "Na żywo" : "Bez połączenia"}</span>` : "";
  const freshNote = fresh ? `<p class="fresh"><b>Przed chwilą:</b> ${esc(fresh)} Ta strona odświeża się sama.</p>` : "";
  const panel = idx >= 0 ? `<p class="hint panel-link">Demo: <a href="${esc(panelUrl())}" target="_blank" rel="noopener">zobacz to zamówienie w panelu florysty<span class="sr-only"> (otworzy się w nowej karcie)</span> ↗</a> i przesuń je dalej sam. Ta strona zostaje otwarta, a zmiana pojawi się tutaj od razu.</p>` : "";
  box.innerHTML = `<div class="status-top"><p class="label">Zamówienie ${esc(o.number)}</p>${live}</div><h1 style="font-size:32px;line-height:38px;margin-top:8px">${head}</h1>${freshNote}${note}${list}${panel}` +
    `<div style="border-top:1px solid var(--rule);margin-top:12px;padding-top:12px">${o.items.map((i) => `<div class="line"><span>${esc(i.name)} × ${i.qty}</span></div>`).join("")}<div class="line sum"><span>Razem</span><span>${zl(o.totalGr)}</span></div><p class="hint">Dla: ${esc(o.recipient)} · dostawa ${slotLabel(o.slot)}</p></div>` +
    `<p class="hint" style="margin-top:10px">Ten link pokazuje aktualny stan zamówienia. Zapisz go albo wróć tu później.</p>` +
    (idx >= 0 ? mailPreview(o) : "");
}

/** Confirmation e-mail preview: the demo sends nothing, it shows what the customer would receive. */
function mailPreview(o: Order): string {
  const m = confirmationEmail({ number: o.number, items: o.items, when: slotLabel(o.slot), recipient: o.recipient, total: zl(o.totalGr), statusUrl: statusUrl() });
  return `<details class="mail"><summary>Tak wyglądałby e-mail do klienta <span class="muted">(demo: nic nie wysyłamy)</span></summary>
    <div class="mail-box"><dl class="mail-head"><div><dt>Od</dt><dd>${esc(m.from)}</dd></div><div><dt>Do</dt><dd>e-mail podany w zamówieniu</dd></div><div><dt>Temat</dt><dd><b>${esc(m.subject)}</b></dd></div></dl>
    ${m.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("")}<p><a class="btn" href="${esc(m.link.href)}">${esc(m.link.text)}</a></p><p>${esc(m.signature)}</p></div></details>`;
}

const notFound = () => { box.innerHTML = `<h1 style="font-size:28px">Nie znaleziono zamówienia.</h1><p><a href="/">Wróć do bukietów</a></p>`; };

async function load(attempt = 0): Promise<void> {
  if (!TOKEN_RE.test(token)) { notFound(); return; }
  const r = await fetch(`/api/orders/${token}`);
  if (!r.ok) { notFound(); return; }
  const o = (await r.json()) as Order;
  const prev = current?.status;
  current = o;
  const label = STEPS.find(([s]) => s === o.status)?.[1];
  const fresh = prev && prev !== o.status && label ? `zamówienie przeszło do etapu „${label}”.` : "";
  render(o, fresh);
  if (fresh && say) say.textContent = `Zamówienie: ${label}.`;
  // The Stripe webhook may arrive a few seconds after the return: poll for about 30 s (fallback when WebSocket is unavailable).
  if (o.status === "pending_payment" && back === "ok" && attempt < 15) setTimeout(() => void load(attempt + 1), 2000);
}

// Live: on every change from the florist or on payment, fetch the current state from the API.
let retry = 0;
function connect() {
  if (!TOKEN_RE.test(token) || !("WebSocket" in window)) return;
  const ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/live?t=${token}&rola=status`);
  let ping = 0;
  ws.onopen = () => { retry = 0; liveState = "on"; ping = window.setInterval(() => ws.send("ping"), 25000); void load(); };
  ws.onmessage = (e) => { if (e.data !== "pong") void load(); };
  ws.onclose = () => {
    clearInterval(ping); liveState = "off"; if (current) render(current);
    window.setTimeout(connect, Math.min(30000, 1000 * 2 ** retry++));
  };
}

void load().then(connect);
