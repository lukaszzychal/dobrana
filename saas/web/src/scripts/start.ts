// Start page: create a demo studio or return to the one remembered in this browser.
import { readKey, saveKey } from "./api";

const create = document.getElementById("create") as HTMLButtonElement;
const err = document.getElementById("err")!;
if (readKey()) document.getElementById("resume")!.hidden = false;

create.addEventListener("click", async () => {
  create.disabled = true; create.setAttribute("aria-busy", "true"); err.hidden = true;
  try {
    const r = await fetch("/api/studios", { method: "POST" });
    const body = (await r.json()) as { key?: string; error?: string };
    if (!r.ok || !body.key) throw new Error(body.error ?? "Nie udało się założyć pracowni.");
    saveKey(body.key);
    location.href = `/studio/#k=${body.key}`;
  } catch (e) {
    err.textContent = e instanceof Error ? e.message : "Nie udało się założyć pracowni."; err.hidden = false;
    create.disabled = false; create.removeAttribute("aria-busy");
  }
});
