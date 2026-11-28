// K2 + K3 Worker. One app on two domains: ordering (K2) and the florist dashboard (K3, ADR 0003).
// On the dashboard domain the home page "/" is the dashboard (/panel/); everything else (API, images, scripts) is shared.
import { createApp, type Env } from "./app";

export { Board } from "./live";

const app = createApp();
export const isPanelHost = (host: string) => host.startsWith("dobrana-panel.");

export default {
  async fetch(req: Request, env: Env & { ASSETS: Fetcher }, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === "/" ) {
      if (isPanelHost(url.hostname)) return env.ASSETS.fetch(new Request(new URL("/panel/", url), req));
      return env.ASSETS.fetch(req);
    }
    return app.fetch(req, env, ctx);
  },
} satisfies ExportedHandler<Env & { ASSETS: Fetcher }>;
