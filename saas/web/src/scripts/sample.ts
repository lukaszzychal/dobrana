// Sample florist page: embeds the widget for the studio from ?s=<public id>, exactly as a florist would.
// Catalogue bouquets hand the order over to Dobrana K2 (delivery and payment); others go to the contact section.
import { stageUrl } from "../../../../shared/stages";
const params = new URLSearchParams(location.search);
const id = params.get("s") ?? "";
const picked = params.get("bukiet");
if (picked) document.getElementById("picked")!.textContent = `Wybrany w kreatorze bukiet: ${picked}.`;
if (/^[0-9a-f]{12}$/.test(id)) {
  const s = document.createElement("script");
  s.src = "/w.js"; s.async = true; s.dataset.studio = id; s.dataset.orderUrl = `/przyklad/?s=${id}#kontakt`;
  s.dataset.catalogOrderUrl = `${stageUrl("K2")}zamowienie/nowe/`;
  document.getElementById("slot")!.append(s);
  document.getElementById("snippet")!.textContent = `<script src="${location.origin}/w.js" data-studio="${id}" data-order-url="/kontakt" async></script>`;
} else {
  document.getElementById("missing")!.hidden = false;
  document.getElementById("snippet")!.hidden = true;
}
