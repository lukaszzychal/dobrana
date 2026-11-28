// Dobrana Studio API (Hono on Cloudflare Workers + D1): studio management and the public widget endpoint.
import { Hono } from "hono";
import { stripeBilling } from "./billing";
import { newKey, newPublicId } from "./domain/access";
import type { Deps, Env, Vars } from "./env";
import { registerBilling } from "./routes/billing";
import { registerStudio } from "./routes/studio";
import { registerWidget } from "./routes/widget";

export const defaultDeps: Deps = { now: () => new Date(), id: () => crypto.randomUUID(), key: newKey, publicId: newPublicId, billing: stripeBilling };

export function createApp(deps: Deps = defaultDeps) {
  const app = new Hono<{ Bindings: Env; Variables: Vars }>().basePath("/api");
  registerStudio(app, deps);
  registerBilling(app, deps);
  registerWidget(app, deps);
  app.notFound((c) => c.json({ error: "Nie ma takiego adresu." }, 404));
  app.onError((err, c) => { console.error(err); return c.json({ error: "Błąd serwera. Spróbuj ponownie." }, 500); });
  return app;
}
