// Dobrana Studio widget (ADR saas 0001): one <script> tag renders the bouquet quiz inside a Shadow DOM, so the
// florist's page styles cannot break it and its styles cannot leak out. Data comes from the public read-only
// endpoint; matching uses the same K1 engine and questions as the landing page.
//   <script src="https://dobrana-studio.lukaszzychal.dev/w.js" data-studio="<public id>" data-order-url="/kontakt" async></script>
import { rank, type Answers, type Axis, type Bouquet, type Weights } from "../../src/lib/matcher";
import { STEPS } from "../../src/lib/quiz";

type Config = { weights: Weights; branding: boolean; bouquets: (Omit<Bouquet, "id" | "alt"> & { catalogId: string | null })[] };

const CSS = `
:host{all:initial;display:block;color:#17211c;font:400 16px/1.5 "Hanken Grotesk",system-ui,sans-serif}
*{box-sizing:border-box}
.box{background:#f4efe6;border:1px solid rgba(23,33,28,.16);border-radius:4px;padding:18px;max-width:560px}
.label{font:500 12px/16px "Hanken Grotesk",system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#4a5a4f;margin:0}
h2{font:400 26px/1.2 "Newsreader",Georgia,serif;letter-spacing:-.01em;margin:6px 0 12px}
h2:focus{outline:none}
.opts{display:grid;gap:8px}
button{font:inherit;color:inherit;cursor:pointer}
.opt{display:block;width:100%;text-align:left;min-height:48px;padding:10px 14px;border:1px solid rgba(23,33,28,.16);border-radius:2px;background:#f9f5ec}
.opt:hover{border-color:#a82f1c}
.opt:focus-visible,.btn:focus-visible,.link:focus-visible{outline:3px solid #1f3a2e;outline-offset:2px}
.row{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap}
.link{background:none;border:0;padding:10px 0;min-height:44px;color:#4a5a4f;text-decoration:underline}
.hint{font-size:14px;color:#4a5a4f;margin:0}
.res img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:2px;background:#ebe4d6;display:block}
.res h2{margin-top:12px}.price{font-weight:600}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border:0;border-radius:4px;background:#a82f1c;color:#f4efe6;font-weight:500;text-decoration:none}
.mark{font-size:12px;color:#4a5a4f;margin:14px 0 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
@media (min-width:520px){.res{display:grid;grid-template-columns:200px 1fr;gap:16px;align-items:start}.res h2{margin-top:0}}
`;

const script = document.currentScript as HTMLScriptElement | null;

function mount(el: HTMLScriptElement) {
  const studio = el.dataset.studio ?? "";
  const orderUrl = el.dataset.orderUrl ?? "";
  // Optional: bouquets copied from the Dobrana catalogue can be ordered with delivery (K2); `bukiet` = catalogue id.
  const catalogOrderUrl = el.dataset.catalogOrderUrl ?? "";
  const origin = new URL(el.src).origin;
  const host = document.createElement("div");
  host.className = "dobrana-widget";
  // Reserve the height of a quiz step so the florist's page does not jump when the widget loads (CLS).
  host.style.display = "block"; host.style.minHeight = "400px";
  el.insertAdjacentElement("afterend", host);
  const root = host.attachShadow({ mode: "open" });
  try {
    const sheet = new CSSStyleSheet(); sheet.replaceSync(CSS); root.adoptedStyleSheets = [sheet];
  } catch {
    const style = document.createElement("style"); style.textContent = CSS; root.append(style);
  }
  const box = document.createElement("div");
  box.className = "box";
  box.setAttribute("role", "region");
  box.setAttribute("aria-label", "Kreator bukietu");
  root.append(box);
  const live = document.createElement("p");
  live.className = "sr"; live.setAttribute("aria-live", "polite");
  root.append(live);

  // Anonymous counters (no cookies, no personal data): one start per quiz run, one finish with the winner.
  const send = (body: object) => {
    const url = `${origin}/api/w/${encodeURIComponent(studio)}/events`;
    const data = JSON.stringify(body);
    try { if (navigator.sendBeacon?.(url, data)) return; } catch { /* fall back to fetch */ }
    void fetch(url, { method: "POST", body: data, keepalive: true, mode: "no-cors" }).catch(() => undefined);
  };
  let started = false;
  let cfg: Config | null = null;
  let answers: Answers = {};
  let step = 0;
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
  const list = (): Bouquet[] => (cfg?.bouquets ?? []).map((b) => ({ ...b, id: b.name, alt: "" }) as Bouquet);
  const catalogOf = (name: string) => cfg?.bouquets.find((x) => x.name === name)?.catalogId ?? null;
  const top = () => rank(list(), answers, cfg!.weights)[0]?.bouquet;
  const brand = () => (cfg?.branding ? `<p class="mark">Kreator: Dobrana Studio</p>` : "");
  const focusHeading = () => box.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });

  function render() {
    if (!cfg) return;
    if (step >= STEPS.length) { renderResult(); return; }
    const s = STEPS[step]!;
    const sofar = Object.keys(answers).length ? top() : undefined;
    box.innerHTML = `<p class="label">Krok ${step + 1} z ${STEPS.length}</p><h2 tabindex="-1">${esc(s.question)}</h2>
      <div class="opts">${s.options.map((o) => `<button class="opt" type="button" data-v="${o.value}">${esc(o.label)}</button>`).join("")}</div>
      <div class="row">${step > 0 ? `<button class="link" type="button" data-back>← Wstecz</button>` : "<span></span>"}
      ${sofar ? `<p class="hint">Na razie pasuje: <b>${esc(sofar.name)}</b></p>` : ""}</div>${brand()}`;
  }

  function renderResult() {
    const b = top();
    if (!b) { box.innerHTML = `<h2 tabindex="-1">Brak bukietów w tej kwiaciarni</h2>${brand()}`; return; }
    // Put the bouquet in the query even when the order URL has a #fragment or its own query string.
    const withBouquet = (base: string, value: string) => { const u = new URL(base, location.href); u.searchParams.set("bukiet", value); return u.toString(); };
    const catalogId = catalogOf(b.name);
    const delivery = catalogId && catalogOrderUrl ? withBouquet(catalogOrderUrl, catalogId) : "";
    const href = delivery || (orderUrl ? withBouquet(orderUrl, b.name) : "");
    const cta = delivery ? "Zamów z dostawą" : "Zapytaj o ten bukiet";
    box.innerHTML = `<p class="label">Twój bukiet</p><div class="res"><img src="${origin}/img/${esc(b.image)}.webp" alt="" width="400" height="500" loading="lazy">
      <div><h2 tabindex="-1">${esc(b.name)}</h2><p class="price">${b.price} zł</p><p>${esc(b.description)}</p>
      <div class="row">${href ? `<a class="btn" href="${esc(href)}">${cta}</a>` : ""}<button class="link" type="button" data-restart>Zacznij od nowa</button></div></div></div>${brand()}`;
    live.textContent = `Polecamy: ${b.name}, ${b.price} zł.`;
    send({ type: "finish", bouquet: b.name });
    host.dispatchEvent(new CustomEvent("dobrana:result", { bubbles: true, composed: true, detail: { name: b.name, price: b.price } }));
  }

  box.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    const opt = t.closest<HTMLElement>("[data-v]");
    if (opt) {
      if (!started) { started = true; send({ type: "start" }); }
      answers = { ...answers, [STEPS[step]!.key as Axis]: opt.dataset.v } as Answers; step += 1; render(); focusHeading(); return;
    }
    if (t.closest("[data-back]")) { step -= 1; const k = STEPS[step]!.key; const { [k]: _, ...rest } = answers; answers = rest; render(); focusHeading(); return; }
    if (t.closest("[data-restart]")) { answers = {}; step = 0; started = false; render(); focusHeading(); }
  });

  box.innerHTML = `<p class="hint">Ładujemy kreator bukietu…</p>`;
  fetch(`${origin}/api/w/${encodeURIComponent(studio)}`)
    .then((r) => (r.ok ? (r.json() as Promise<Config>) : Promise.reject(new Error(String(r.status)))))
    .then((c) => { cfg = c; render(); })
    .catch(() => { box.innerHTML = `<p class="hint">Kreator jest chwilowo niedostępny.</p>`; });
}

if (script?.dataset.studio) mount(script);
