// Dobrana Studio API (Hono on Cloudflare Workers + D1). Slice 1: studios and bouquets.
import { Hono } from "hono";
import { newKey, newPublicId } from "./domain/access";
import type { Deps, Env, Vars } from "./env";
import { registerStudio } from "./routes/studio";

export const defaultDeps: Deps = { now: () => new Date(), id: () => crypto.randomUUID(), key: newKey, publicId: newPublicId };

export function createApp(deps: Deps = defaultDeps) {
  const app = new Hono<{ Bindings: Env; Variables: Vars }>().basePath("/api");
  registerStudio(app, deps);
  app.notFound((c) => c.json({ error: "Nie ma takiego adresu." }, 404));
  app.onError((err, c) => { console.error(err); return c.json({ error: "Błąd serwera. Spróbuj ponownie." }, 500); });
  return app;
}
