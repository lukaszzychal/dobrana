// Panel florysty K3 (tryb pokazowy). Stan zawsze z API; zmiany na żywo przez WebSocket (/api/live), przykłady odświeżane co minutę.
// Ruch „Połączenie”: karteczka dla nowego zamówienia, przejazd karty w Tablicy, mała pieczątka w Kolejce, arkusz z boku / z dołu.
import { esc, slotLabel } from "./format";

type Recipe = { items: string[]; size: string; wrap: string } | null;
type Item = { id: string; name: string; qty: number; recipe: Recipe };
type View = { status: string; label: string; next: string | null; inFlow: boolean; step: number };
type Order = View & {
  number: string; slot: string; sample?: boolean; items: Item[]; card: string;
  delivery: { name: string; street: string; flat?: string | null; phone?: string; zip?: string; notes: string | null; surprise: boolean };
  events?: { to_status: string; direction: string; at: string }[];
};
type Board = { date: string; now: string; samples: Order[]; mine: Order | null };
type Live = { type: "status"; status: string; label: string; step: number; next: string | null } | { type: "paid"; number: string };

const FLOW = ["paid", "preparing", "on_the_way", "delivered"] as const;
const COLS: Record<string, string> = { paid: "Do ułożenia", preparing: "Układane", on_the_way: "W drodze", delivered: "Dostarczone" };
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = (k: string, v?: string) => { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch { /* prywatne okno */ } return null; };

// Token własnego zamówienia: z linku ze strony statusu (?t=) albo zapamiętany w tej karcie.
const params = new URLSearchParams(location.search);
const token = (/^[0-9a-f]{32}$/.test(params.get("t") ?? "") ? params.get("t") : store("k3-token")) ?? "";
if (token) store("k3-token", token);

let data: Board | null = null;
let view: "kolejka" | "tablica" = (() => { try { return localStorage.getItem("k3-view") === "tablica" ? "tablica" : "kolejka"; } catch { return "kolejka"; } })();
let busy = false;

// ---------- Widok ----------
const hourOf = (slot: string) => Number(slot.slice(11, 13));
const img = (id: string, w: number, h: number) => `<img src="/img/${esc(id)}.webp" alt="" width="${w}" height="${h}" loading="lazy">`;

function card(o: Order): string {
  const it = o.items[0];
  const rec = it?.recipe ? `<p class="p-meta">${esc(it.recipe.items.slice(0, 2).join(", "))}…</p>` : "";
  const warn = o.delivery.notes ? `<p class="p-warn">Kurier: ${esc(o.delivery.notes)}</p>` : "";
  const tags = (o.delivery.surprise ? `<span class="p-tag surprise">Niespodzianka</span>` : "") + `<span class="p-tag">Przykład</span>`;
  return `<article class="p-card${o.status === "delivered" ? " done" : ""}" data-key="${esc(o.number)}">
    <div class="p-mrow">${it ? img(it.id, 56, 70) : ""}<div class="p-mbody"><h3>${esc(it?.name ?? "")}${it && it.qty > 1 ? ` × ${it.qty}` : ""}</h3><span class="p-st ${o.status}">${esc(o.label)}</span>${rec}</div></div>
    <p class="p-note">„${esc(o.card)}”</p><p class="p-to">Dla: <b>${esc(o.delivery.name)}</b>, ${esc(o.delivery.street)}</p>${warn}
    <div class="p-row"><span class="p-num">${esc(o.number)}</span><span class="p-tags">${tags}</span></div></article>`;
}
const mineLink = (o: Order) =>
  `<button class="p-mine" type="button" data-key="mine" data-open aria-haspopup="dialog">Twoje zamówienie: <b>${esc(o.items[0]?.name ?? "")}</b> · <span class="p-st ${o.status}">${esc(o.label)}</span> · szczegóły ↑<span class="p-stamp" aria-hidden="true">${esc(o.label)}</span></button>`;

function renderQueue(b: Board): string {
  const nowH = Number(new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", hour: "2-digit", hourCycle: "h23" }).format(new Date(b.now)));
  const orders = [...b.samples, ...(b.mine?.inFlow ? [b.mine] : [])];
  const slots = [...new Set(orders.map((o) => o.slot))].sort();
  const today = slots.filter((s) => s.startsWith(b.date));
  const current = today.find((s) => hourOf(s) <= nowH && nowH < hourOf(s) + 2) ?? today.find((s) => hourOf(s) > nowH);
  const rank = (s: string) => (!s.startsWith(b.date) ? 3 : hourOf(s) + 2 <= nowH ? 4 : s === current ? 0 : hourOf(s) > nowH ? 1 : 2);
  const ordered = slots.sort((a, z) => rank(a) - rank(z) || a.localeCompare(z));
  let nextUsed = false;
  return ordered.map((s) => {
    const list = orders.filter((o) => o.slot === s);
    const todo = list.filter((o) => o.status === "paid" || o.status === "preparing").length;
    const r = rank(s);
    const dep = `wyjazd ${String(hourOf(s)).padStart(2, "0")}:00`;
    let head = r === 4 ? "Wcześniej dziś" : r === 3 ? `${slotLabel(s).split(",")[0] ?? ""} · ${dep}` : dep;
    if (r === 0) head = `Teraz · ${head}`;
    else if (r === 1 && !nextUsed) { head = `Następne · ${head}`; nextUsed = true; }
    const cards = list.map((o) => (o.sample ? card(o) : mineLink(o))).join("");
    return `<section class="p-win" aria-labelledby="w-${s}"><div class="p-wh"><h2 id="w-${s}">${hourOf(s)}–${hourOf(s) + 2}</h2><span class="label">${esc(head)}</span><span class="p-cnt">${todo || "nic"} do zrobienia</span></div><div class="p-list">${cards}</div></section>`;
  }).join("");
}

function renderBoard(b: Board): string {
  return FLOW.map((st) => {
    const list = b.samples.filter((o) => o.status === st);
    const mine = b.mine?.inFlow && b.mine.status === st ? mineLink(b.mine) : "";
    return `<section class="p-col" data-st="${st}" aria-labelledby="c-${st}"><h2 id="c-${st}">${COLS[st]} <span>${list.length + (mine ? 1 : 0)}</span></h2><div class="p-list">${mine}${list.map(card).join("")}</div></section>`;
  }).join("");
}

function renderTicket(o: Order): string {
  const it = o.items[0];
  const r = it?.recipe;
  const flowIdx = FLOW.indexOf(o.status as (typeof FLOW)[number]);
  const undo = flowIdx > 0 ? `<button class="p-link" type="button" data-move="back">← Cofnij do „${esc(COLS_LABEL[FLOW[flowIdx - 1]!]!)}”</button>` : "";
  const act = o.inFlow ? `<button class="btn" type="button" data-move="forward"${o.next ? "" : " disabled"}>${esc(o.next ?? "Dostarczone ✓")}</button>` : `<button class="btn" type="button" disabled>${esc(o.label)}</button>`;
  const d = o.delivery;
  return `<div class="p-thead"><p class="label">Twoje zamówienie testowe</p><button class="p-close" type="button" id="closeSheet" aria-label="Zamknij">×</button></div>
    <p>Status: <span class="p-st ${o.status}">${esc(o.label)}</span> · dostawa ${esc(slotLabel(o.slot))}</p>
    <div class="p-acts">${act}${undo}</div>
    <ol class="p-steps" aria-label="Etapy zamówienia">${FLOW.map((s, i) => `<li class="${i <= flowIdx ? "on" : ""}">${COLS_LABEL[s]}</li>`).join("")}</ol>
    <div class="p-sec"><h3>Co ułożyć</h3><div class="p-what2">${it ? img(it.id, 96, 120) : ""}<div><p class="p-bk">Bukiet × ${it?.qty ?? 1}<b id="sheetName">${esc(it?.name ?? "")}</b></p>${r ? `<ul class="p-rec">${r.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul><p class="p-meta">${esc(r.size)} · ${esc(r.wrap)}</p>` : ""}</div></div></div>
    <div class="p-sec"><h3>Bilecik do napisania</h3><p class="p-bil">„${esc(o.card)}”</p></div>
    <div class="p-sec"><h3>Dostawa</h3><dl class="p-dl"><div><dt>Numer</dt><dd>${esc(o.number)}</dd></div><div><dt>Odbiorca</dt><dd>${esc(d.name)}${d.phone ? `, tel. ${esc(d.phone)}` : ""}</dd></div><div><dt>Adres</dt><dd>${esc(d.street)}${d.flat ? ` m. ${esc(d.flat)}` : ""}${d.zip ? `, ${esc(d.zip)} Warszawa` : ""}</dd></div>${d.notes ? `<div><dt>Dla kuriera</dt><dd>${esc(d.notes)}</dd></div>` : ""}<div><dt>Niespodzianka</dt><dd>${d.surprise ? "tak (kurier dzwoni tylko, gdy nikogo nie zastanie)" : "nie"}</dd></div></dl></div>
    <p class="p-meta">Przesuwasz tylko swoje zamówienie; przykładowe zmieniają się same. Pomyłka? „Cofnij” wraca o jeden etap.</p>`;
}
const COLS_LABEL: Record<string, string> = { paid: "Opłacone", preparing: "Układane", on_the_way: "W drodze", delivered: "Dostarczone" };

/** Przejazd kart między kolumnami Tablicy (FLIP): zapamiętaj pozycje przed zmianą, animuj po. */
function flip(update: () => void) {
  const boardEl = $("board");
  if (reduce || boardEl.hidden) { update(); return; }
  const before = new Map([...boardEl.querySelectorAll<HTMLElement>("[data-key]")].map((el) => [el.dataset.key!, el.getBoundingClientRect()]));
  update();
  for (const el of boardEl.querySelectorAll<HTMLElement>("[data-key]")) {
    const a = before.get(el.dataset.key!);
    if (!a) continue;
    const b = el.getBoundingClientRect();
    const dx = a.left - b.left, dy = a.top - b.top;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
  }
}

function render() {
  if (!data) return;
  const b = data;
  const all = [...b.samples, ...(b.mine?.inFlow ? [b.mine] : [])];
  const n = (s: string) => all.filter((o) => o.status === s).length;
  const d = new Date(b.now);
  const wd = new Intl.DateTimeFormat("pl-PL", { weekday: "long", timeZone: "Europe/Warsaw" }).format(d);
  const dm = new Intl.DateTimeFormat("pl-PL", { day: "2-digit", month: "2-digit", timeZone: "Europe/Warsaw" }).format(d);
  $("dayTitle").textContent = `Dziś, ${wd} ${dm}`;
  $("daySum").innerHTML = `<span><b>${n("paid") + n("preparing")}</b> do ułożenia</span><span><b>${n("on_the_way")}</b> w drodze</span><span><b>${n("delivered")}</b> dostarczone</span>`;
  flip(() => { $("queue").innerHTML = renderQueue(b); $("board").innerHTML = renderBoard(b); });
  $("queue").hidden = view !== "kolejka";
  $("board").hidden = view !== "tablica";
  document.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.view === view)));
  const m = b.mine;
  $("noMine").hidden = !!m?.inFlow;
  if (m && !m.inFlow) $("noMine").innerHTML = m.status === "pending_payment" ? "Twoje zamówienie czeka jeszcze na płatność. Po opłaceniu pojawi się tutaj samo." : "Twoje zamówienie zostało anulowane (płatność nie została dokończona).";
  $("bar").hidden = !m?.inFlow;
  if (m?.inFlow) {
    $("barWin").textContent = slotLabel(m.slot);
    $("barStatus").className = `p-st ${m.status}`; $("barStatus").textContent = m.label;
    $("barName").textContent = `${m.items[0]?.name ?? ""} ↑`;
    const act = $<HTMLButtonElement>("barAct"); act.textContent = m.next ?? "Dostarczone ✓"; act.disabled = !m.next || busy;
  }
  if (m && !$("sheet").hidden) $("ticket").innerHTML = renderTicket(m);
}

// ---------- Dane i akcje ----------
async function load() {
  const r = await fetch(`/api/panel/board${token ? `?t=${token}` : ""}`);
  if (!r.ok) throw new Error(String(r.status));
  return (await r.json()) as Board;
}

function toast(html: string) {
  const t = $("toast"); t.innerHTML = html; t.hidden = false;
  clearTimeout((toast as unknown as { h?: number }).h); (toast as unknown as { h?: number }).h = window.setTimeout(() => { t.hidden = true; }, 4000);
}
const announce = (s: string) => { $("announce").textContent = s; };

function applyMine(v: View) {
  if (!data?.mine) return;
  const changed = data.mine.status !== v.status;
  data.mine = { ...data.mine, ...v };
  // Echo tej samej zmiany (WebSocket po własnym kliknięciu) nie przerysowuje listy, żeby nie zgasić animacji.
  if (!changed) return;
  render();
  {
    const link = view === "kolejka" ? $("queue").querySelector<HTMLElement>(".p-mine") : null;
    if (link && !reduce) { link.classList.remove("is-moved"); void link.offsetWidth; link.classList.add("is-moved"); }
    announce(`Twoje zamówienie: ${v.label}.`);
  }
}

/** Blokada przycisków na czas zapisu bez przerysowania listy (animacja pieczątki musi dożyć do końca). */
function setBusy(on: boolean) {
  busy = on;
  document.querySelectorAll<HTMLButtonElement>("#barAct, [data-move]").forEach((b) => { b.toggleAttribute("aria-busy", on); if (on) b.disabled = true; });
  if (!on && data?.mine) {
    const act = $<HTMLButtonElement>("barAct"); act.disabled = !data.mine.next;
    document.querySelectorAll<HTMLButtonElement>("[data-move]").forEach((b) => { b.disabled = b.dataset.move === "forward" && !data?.mine?.next; });
  }
}

async function move(dir: "forward" | "back") {
  if (!data?.mine || busy) return;
  setBusy(true);
  try {
    const r = await fetch(`/api/panel/orders/${token}/status`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ seen: data.mine.status, dir }) });
    const body = (await r.json()) as View & { error?: string };
    if (r.ok || r.status === 409) applyMine(body);
    if (!r.ok && body.error) toast(esc(body.error));
  } catch { toast("Brak połączenia. Spróbuj jeszcze raz."); }
  finally { setBusy(false); }
}

// ---------- Arkusz ----------
let lastFocus: HTMLElement | null = null;
function openSheet() {
  if (!data?.mine) return;
  lastFocus = document.activeElement as HTMLElement;
  $("ticket").innerHTML = renderTicket(data.mine);
  $("sheet").hidden = false; $("scrim").hidden = false;
  if (!reduce) {
    const desk = matchMedia("(min-width: 900px)").matches;
    $("ticket").animate([{ transform: desk ? "translateX(100%)" : "translateY(100%)" }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
    $("scrim").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "backwards" });
  }
  $("closeSheet").focus({ preventScroll: true });
}
function closeSheet() { $("sheet").hidden = true; $("scrim").hidden = true; lastFocus?.focus(); }

document.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const mv = t.closest<HTMLButtonElement>("[data-move]");
  if (mv && !mv.disabled) { void move(mv.dataset.move as "forward" | "back"); return; }
  if (t.closest("[data-open]") || t.closest("#openSheet")) { openSheet(); return; }
  if (t.closest("#closeSheet") || t.id === "scrim") { closeSheet(); return; }
  const v = t.closest<HTMLButtonElement>("[data-view]");
  if (v) { view = v.dataset.view === "tablica" ? "tablica" : "kolejka"; try { localStorage.setItem("k3-view", view); } catch { /* bez pamięci */ } render(); }
});
$("barAct").addEventListener("click", () => void move("forward"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !$("sheet").hidden) closeSheet();
  // Pułapka fokusu w arkuszu (dialog modalny).
  if (e.key === "Tab" && !$("sheet").hidden) {
    const f = [...$("sheet").querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")];
    if (!f.length) return;
    const first = f[0]!, last = f[f.length - 1]!;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

// ---------- Na żywo ----------
function setLive(state: "on" | "off" | "connecting") {
  $("live").dataset.state = state;
  $("liveText").textContent = state === "on" ? "Na żywo" : state === "off" ? "Bez połączenia, ponawiam…" : "Łączenie…";
}
let retry = 0;
function connect() {
  if (!token) { setLive("on"); return; } // sam podgląd: przykłady odświeżane co minutę
  setLive("connecting");
  const ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/api/live?t=${token}&rola=panel`);
  let ping = 0;
  ws.onopen = () => { retry = 0; setLive("on"); ping = window.setInterval(() => ws.send("ping"), 25000); void refresh(); };
  ws.onmessage = (e) => {
    if (e.data === "pong") return;
    const m = JSON.parse(String(e.data)) as Live;
    if (m.type === "status") applyMine({ status: m.status, label: m.label, step: m.step, next: m.next, inFlow: m.step >= 0 });
    if (m.type === "paid") void refresh(true);
  };
  ws.onclose = () => { clearInterval(ping); setLive("off"); window.setTimeout(connect, Math.min(30000, 1000 * 2 ** retry++)); };
}

async function refresh(newMine = false) {
  try {
    const was = data?.mine?.inFlow;
    data = await load();
    render();
    if (newMine && data.mine?.inFlow && !was) {
      const el = document.querySelector<HTMLElement>(view === "kolejka" ? "#queue .p-mine" : "#board .p-mine");
      if (el && !reduce) el.classList.add("is-new");
      toast(`<b>Nowe zamówienie:</b> ${esc(data.mine.items[0]?.name ?? "")}, ${esc(slotLabel(data.mine.slot))}`);
      announce("Nowe zamówienie w panelu.");
    }
  } catch { $("fatal").hidden = false; $("fatal").textContent = "Nie udało się wczytać panelu. Odśwież stronę za chwilę."; }
}

void refresh().then(connect);
// Przykładowe zamówienia przesuwają się z czasem: odświeżenie na początku każdej minuty.
window.setTimeout(() => { void refresh(); window.setInterval(() => void refresh(), 60000); }, (60 - new Date().getSeconds()) * 1000 + 300);
