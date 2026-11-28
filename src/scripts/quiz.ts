import bouquetData from "../data/bouquets.json";
import { best, type Answers, type Bouquet, type Occasion, type Who } from "../lib/matcher";
import { noteFor } from "../lib/notes";
import { buildOrderMessage, whatsappLink } from "../lib/order";
import { position, remaining, STEPS } from "../lib/quiz";

const bouquets = bouquetData as Bouquet[];
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const section = document.getElementById("kreator");

if (section) {
  const images = JSON.parse($("bouquet-images").textContent ?? "{}") as Record<string, string>;
  const whatsapp = section.dataset.whatsapp ?? "";
  const orders = section.dataset.orders ?? "";
  const body = $("qbody");
  const prev = $("prev");
  const chip = $("chip");
  const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let answers: Answers = {};
  let prefilled = false; // occasion picked from the "Bukiety na każdą okazję" list
  let picked: string | null = null; // bouquet picked directly from the collection
  let noteIndex = 0;

  const current = (): Bouquet => (picked ? bouquets.find((b) => b.id === picked)! : best(bouquets, answers));

  function setPreview(b: Bouquet, final: boolean) {
    const apply = () => {
      const img = $<HTMLImageElement>("pimg");
      img.src = images[b.id] ?? img.src;
      img.removeAttribute("srcset");
      img.alt = b.alt;
      $("pname").textContent = b.name;
      $("pprice").textContent = `od ${b.price} zł`;
      $("pdesc").textContent = b.description;
      const asked = picked !== null || Object.values(answers).some((v) => v !== undefined);
      $("plabel").textContent = final ? "Ten bukiet pasuje" : asked ? "Na razie najlepiej pasuje" : "Przykładowy bukiet";
      $("prev").toggleAttribute("data-asked", asked || final);
      prev.classList.remove("swap");
    };
    if (reduceMotion()) apply();
    else {
      prev.classList.add("swap");
      window.setTimeout(apply, 220);
    }
  }

  const focusHeading = () => ($("leg") ?? $("rtitle"))?.focus({ preventScroll: true });

  function renderStep() {
    const left = remaining(answers);
    const step = left[0];
    if (!step) return renderResult();
    const { n, total } = position(answers, prefilled);
    body.innerHTML =
      `<div class="qtop"><span class="label">Pytanie ${n} z ${total}</span></div>` +
      `<div class="bar" aria-hidden="true"><i style="width:${(n / total) * 100}%"></i></div>` +
      `<form><fieldset><legend tabindex="-1" id="leg">${step.question}</legend>` +
      `<div class="opts${step.options.every((o) => o.label.length <= 16) ? " short" : ""}">` +
      step.options
        .map((o) => `<label class="opt"><input type="radio" name="${step.key}" value="${o.value}"><span>${o.label}</span></label>`)
        .join("") +
      `</div></fieldset><div class="qnav"><button class="btn ghost" type="button" id="back"${n === 1 ? " disabled" : ""}>Wstecz</button>` +
      `<button class="btn" type="button" id="next" disabled>${left.length === 1 ? "Pokaż bukiet" : "Dalej"}</button></div></form>`;

    body.querySelector("form")!.addEventListener("submit", (e) => e.preventDefault());
    const next = $<HTMLButtonElement>("next");
    body.querySelectorAll<HTMLInputElement>("input[type=radio]").forEach((r) =>
      r.addEventListener("change", () => {
        (answers as Record<string, string>)[step.key] = r.value;
        next.disabled = false;
        setPreview(best(bouquets, answers), false);
      }),
    );
    next.addEventListener("click", () => {
      if (answers[step.key] === undefined) return;
      renderStep();
      focusHeading();
    });
    $("back").addEventListener("click", () => {
      const answered = STEPS.filter((s) => answers[s.key] !== undefined && !(prefilled && s.key === "occasion"));
      const last = answered.at(-1);
      if (!last) return;
      delete answers[last.key];
      renderStep();
      focusHeading();
      setPreview(best(bouquets, answers), false);
    });
  }

  function renderResult() {
    const b = current();
    setPreview(b, true);
    body.innerHTML =
      `<div class="res"><h3 id="rtitle" tabindex="-1">${b.name} · od ${b.price} zł</h3><p class="lead">${b.description}</p>` +
      `<label class="t" for="note">Podpowiedź na bilecik (możesz zmienić)</label><textarea id="note" rows="2"></textarea>` +
      `<button class="btn ghost" type="button" id="othernote" style="margin-top:10px">Inna podpowiedź</button>` +
      `<label class="t" for="msg">Wiadomość do zamówienia</label><textarea id="msg" rows="6" readonly></textarea>` +
      `<div class="acts"><a class="btn" id="order" href="#">Zamów z dostawą</a><button class="btn ghost" type="button" id="copy">Kopiuj wiadomość</button>` +
      `<a class="btn ghost" id="wa" href="#" target="_blank" rel="noopener">Otwórz WhatsApp (demo)</a>` +
      `<button class="btn ghost" type="button" id="again">Zacznij od nowa</button></div>` +
      `<p class="small" id="status" role="status"></p><p class="small">To demo: numer jest przykładowy i nic nie zostanie wysłane.</p></div>`;

    // The result starts with the bouquet name: scroll to it (on phones the card is taller than the screen).
    $("rtitle").scrollIntoView({ block: "start" });
    const note = $<HTMLTextAreaElement>("note");
    const msg = $<HTMLTextAreaElement>("msg");
    note.value = noteFor(answers.occasion, noteIndex);
    const update = () => {
      msg.value = buildOrderMessage({ bouquet: b, who: answers.who as Who | undefined, occasion: answers.occasion as Occasion | undefined, note: note.value });
      $<HTMLAnchorElement>("wa").href = whatsappLink(whatsapp, msg.value);
      // Ordering in K2: bouquet and card note travel in the URL (card note up to 200 chars, as in K2).
      $<HTMLAnchorElement>("order").href = `${orders}/zamowienie/nowe/?bukiet=${encodeURIComponent(b.id)}&bilecik=${encodeURIComponent(note.value.slice(0, 200))}`;
    };
    note.addEventListener("input", update);
    update();
    $("othernote").addEventListener("click", () => {
      noteIndex += 1;
      note.value = noteFor(answers.occasion, noteIndex);
      update();
    });
    $("copy").addEventListener("click", async () => {
      const status = $("status");
      try {
        await navigator.clipboard.writeText(msg.value);
        status.textContent = "Skopiowano wiadomość.";
      } catch {
        msg.removeAttribute("readonly");
        msg.select();
        status.textContent = "Zaznaczono tekst: skopiuj go ręcznie (Ctrl lub Cmd + C).";
      }
    });
    $("again").addEventListener("click", () => reset());
    focusHeading();
  }

  function reset() {
    picked = null;
    noteIndex = 0;
    const occasion = prefilled ? answers.occasion : undefined;
    answers = occasion ? { occasion } : {};
    if (!occasion) {
      prefilled = false;
      chip.classList.remove("on");
    }
    renderStep();
    setPreview(best(bouquets, answers), false);
  }

  function chooseOccasion(key: Occasion) {
    picked = null;
    noteIndex = 0;
    answers = { occasion: key };
    prefilled = true;
    const label = STEPS.find((s) => s.key === "occasion")!.options.find((o) => o.value === key)!.label;
    $("chipt").textContent = `Okazja: ${label}`;
    chip.classList.add("on");
    renderStep();
    setPreview(best(bouquets, answers), false);
  }

  $("chipx").addEventListener("click", () => {
    delete answers.occasion;
    prefilled = false;
    chip.classList.remove("on");
    renderStep();
    setPreview(best(bouquets, answers), false);
  });
  document.querySelectorAll<HTMLElement>("[data-occ]").forEach((a) =>
    a.addEventListener("click", () => {
      chooseOccasion(a.dataset.occ as Occasion);
      window.setTimeout(focusHeading, 350);
    }),
  );
  document.querySelectorAll<HTMLElement>("[data-pick]").forEach((a) =>
    a.addEventListener("click", () => {
      answers = {};
      prefilled = false;
      chip.classList.remove("on");
      picked = a.dataset.pick ?? null;
      noteIndex = 0;
      renderResult();
      window.setTimeout(focusHeading, 350);
    }),
  );

  renderStep();
}
