// Klikalny prototyp makiety R2-3 (nie produkcja): przesuwanie własnego zamówienia, arkusz, wspólny stan Kolejka/Tablica.
(() => {
  const STEPS = [
    { key: "paid", label: "Opłacone", action: "Zacznij układać" },
    { key: "prep", label: "Układane", action: "Wydaj kurierowi" },
    { key: "way", label: "W drodze", action: "Oznacz jako dostarczone" },
    { key: "done", label: "Dostarczone", action: null },
  ];
  const KEY = "k3-proto-step";
  let i = 0;
  try { i = Number(sessionStorage.getItem(KEY)) || 0; } catch {}
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const sheet = $("#sheet"), scrim = $("#scrim");
  // Wariant ruchu (tylko makieta): ?ruch=spokojny|fizyczny|bilecik, zapamiętany między widokami.
  const MODES = ["spokojny", "fizyczny", "bilecik", "polaczenie"];
  let mode = new URLSearchParams(location.search).get("ruch");
  try { if (!MODES.includes(mode)) mode = sessionStorage.getItem("k3-proto-ruch"); else sessionStorage.setItem("k3-proto-ruch", mode); } catch {}
  if (!MODES.includes(mode)) mode = "spokojny";
  document.documentElement.dataset.motion = mode;
  $$(".mock [data-motion]").forEach((a) => { if (a.dataset.motion === mode) a.setAttribute("aria-current", "true"); });
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Animacja od nowa (także przy kolejnym kliknięciu) + pieczątka z nazwą etapu.
  function pulse(el, label) {
    if (!el) return;
    let st = el.querySelector(":scope > .stamp");
    if (label) {
      if (!st) { st = document.createElement("span"); st.className = "stamp"; st.setAttribute("aria-hidden", "true"); el.appendChild(st); }
      st.textContent = label;
    }
    el.classList.toggle("is-moved", false); void el.offsetWidth; el.classList.toggle("is-moved", true);
  }
  let lastFocus = null;

  function render(announce) {
    const s = STEPS[i];
    $$("[data-act]").forEach((b) => {
      b.textContent = s.action ?? "Dostarczone ✓";
      b.disabled = !s.action;
    });
    $$("[data-mst]").forEach((el) => { el.textContent = s.label; el.className = `st ${s.key}`; });
    // Cofnięcie o jeden etap (poprawka pomyłki); na serwerze też tylko o jeden krok i z zapisem czasu.
    $$("[data-undo]").forEach((b) => { b.hidden = i === 0; if (i > 0) b.textContent = `← Cofnij do „${STEPS[i - 1].label}”`; });
    $$(".steps li").forEach((li, n) => li.classList.toggle("on", n <= i));
    // Tablica: karta „Twoje zamówienie” w kolumnie swojego statusu, liczniki kolumn.
    const mine = $("#mineCard");
    const col = $(`.col[data-st="${s.key}"] .list`);
    if (mine && col && mine.parentElement !== col) {
      const before = mine.getBoundingClientRect();
      col.prepend(mine);
      if (announce && (mode === "fizyczny" || mode === "polaczenie") && !reduce) {
        const after = mine.getBoundingClientRect();
        mine.animate([{ transform: `translate(${before.left - after.left}px, ${before.top - after.top}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" });
      }
    }
    if (announce) { pulse(mine, s.label); pulse($("button.minelink:not(#mineCard)"), s.label); pulse($(".bar"), null); }
    $$(".col").forEach((c) => { const n = c.querySelector("h2 span"); if (n) n.textContent = String(c.querySelectorAll(".list > *").length); });
    if (announce) $("#live").textContent = `Twoje zamówienie: ${s.label}.`;
    try { sessionStorage.setItem(KEY, String(i)); } catch {}
  }
  function advance() { if (i < STEPS.length - 1) { i += 1; render(true); } }
  function open() {
    lastFocus = document.activeElement; sheet.hidden = false; scrim.hidden = false;
    // Jedna animacja z JS (bez nakładania się reguł CSS): komputer = panel z prawej, telefon = arkusz z dołu.
    const desk = matchMedia("(min-width: 900px)").matches;
    const t = sheet.querySelector(".ticket");
    const K = {
      spokojny: [{ opacity: 0 }, { opacity: 1 }],
      fizyczny: desk ? [{ transform: "translateX(100%)" }, { transform: "none" }] : [{ transform: "translateY(100%)" }, { transform: "none" }],
      bilecik: desk ? [{ opacity: 0.2, transform: "scaleX(.6)", transformOrigin: "100% 50%" }, { opacity: 1, transform: "none", transformOrigin: "100% 50%" }]
                    : [{ opacity: 0.2, transform: "scaleY(.55)", transformOrigin: "50% 0" }, { opacity: 1, transform: "none", transformOrigin: "50% 0" }],
    };
    if (!reduce) {
      t.animate(K[mode === "polaczenie" ? "fizyczny" : mode], { duration: mode === "spokojny" ? 200 : 320, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" });
      scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "backwards" });
    }
    $("#close").focus({ preventScroll: true });
  }
  function close() { sheet.hidden = true; scrim.hidden = true; lastFocus?.focus(); }

  $$("[data-act]").forEach((b) => b.addEventListener("click", advance));
  $$("[data-undo]").forEach((b) => b.addEventListener("click", () => { if (i > 0) { i -= 1; render(true); } }));
  $$("[data-open]").forEach((b) => b.addEventListener("click", open));
  $("#close").addEventListener("click", close);
  scrim.addEventListener("click", close);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !sheet.hidden) close(); });
  $("#reset")?.addEventListener("click", () => { i = 0; render(true); });
  // Symulacja nowego zamówienia (w produkcji przychodzi na żywo z webhooka Stripe).
  let toastTimer;
  $("#simulate")?.addEventListener("click", () => {
    const card = $("#newOrder").content.firstElementChild.cloneNode(true);
    card.classList.add("is-new");
    const board = $('.col[data-st="paid"] .list');
    const win = $$(".win").find((w) => w.querySelector("h2")?.textContent.trim() === "14–16");
    const list = board || win?.querySelector(".list");
    const anchor = list.querySelector("#mineCard");
    if (anchor) anchor.after(card); else list.prepend(card);
    $$(".col").forEach((c) => { const n = c.querySelector("h2 span"); if (n) n.textContent = String(c.querySelectorAll(".list > *").length); });
    const t = $("#toast");
    t.innerHTML = '<span class="live"><i></i></span><span><b>Nowe zamówienie:</b> Różowy Wiatr, dziś 14–16</span>';
    t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 4000);
    $("#live").textContent = "Nowe zamówienie: Różowy Wiatr, dziś 14–16.";
    card.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  });
  render(false);
  if (location.hash === "#arkusz") open();
})();
