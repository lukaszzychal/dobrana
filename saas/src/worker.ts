// K4 Worker entry: HTTP API plus the daily cleanup of expired demo studios (Cron Trigger).
import { createApp, defaultDeps } from "./app";
import { cleanupExpired } from "./cleanup";
import type { Env } from "./env";

const app = createApp();

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const result = await cleanupExpired(env, defaultDeps);
    console.log(JSON.stringify({ event: "demo_cleanup", ...result }));
  },
} satisfies ExportedHandler<Env>;
