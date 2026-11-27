// API Dobrany (Hono na Cloudflare Workers + D1), złożone z poddomen:
// zamawianie (K2), płatności (Stripe), realizacja / panel florysty (K3) i powiadomienia na żywo (K3).
import { Hono } from "hono";
import type { Env, Deps } from "./env";
import { stripePayments } from "./payments";
import { registerOrdering } from "./routes/ordering";
import { registerPanel } from "./routes/panel";
import { notifyBoard, registerRealtime } from "./routes/realtime";
import { registerStripe } from "./routes/stripe";

export type { Env, Deps } from "./env";
export { CHECKOUT_MINUTES } from "./routes/ordering";

const randomHex = (bytes: number) => [...crypto.getRandomValues(new Uint8Array(bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
export const defaultDeps: Deps = { now: () => new Date(), id: () => crypto.randomUUID(), token: () => randomHex(16), payments: stripePayments, notify: notifyBoard };

export function createApp(deps: Deps = defaultDeps) {
  const app = new Hono<{ Bindings: Env }>().basePath("/api");
  registerOrdering(app, deps);
  registerStripe(app, deps);
  registerPanel(app, deps);
  registerRealtime(app);
  app.notFound((c) => c.json({ error: "Nie ma takiego adresu." }, 404));
  app.onError((err, c) => { console.error(err); return c.json({ error: "Błąd serwera. Spróbuj ponownie." }, 500); });
  return app;
}
