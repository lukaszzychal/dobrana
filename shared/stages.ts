// Dobrana stages and their live addresses: single source for every app (K1 landing, K2+K3 orders and dashboard,
// K4 studio, hub). Change a domain here and every navigation follows.
export const HUB_URL = "https://dobrana.lukaszzychal.dev/";
export type StageId = "K1" | "K2" | "K3" | "K4";
export type Stage = { id: StageId; label: string; labelEn: string; url: string };

export const STAGES: readonly Stage[] = [
  { id: "K1", label: "Wizytówka", labelEn: "Landing page", url: "https://dobrana-wizytowka.lukaszzychal.dev/" },
  { id: "K2", label: "Zamówienia", labelEn: "Orders", url: "https://dobrana-zamowienia.lukaszzychal.dev/" },
  { id: "K3", label: "Panel florysty", labelEn: "Florist dashboard", url: "https://dobrana-panel.lukaszzychal.dev/" },
  { id: "K4", label: "Studio (SaaS)", labelEn: "Studio (SaaS)", url: "https://dobrana-studio.lukaszzychal.dev/" },
];

export const stageUrl = (id: StageId): string => STAGES.find((s) => s.id === id)!.url;
/** Order form in K2 with a bouquet from the Dobrana catalogue preselected. */
export const orderUrl = (catalogId: string): string => `${stageUrl("K2")}zamowienie/nowe/?bukiet=${encodeURIComponent(catalogId)}`;
