// K4 Worker entry: HTTP API plus the daily cleanup of expired demo studios (Cron Trigger).
import { createApp } from "./app";
import { studios } from "./db/studios";
import type { Env } from "./env";

const app = createApp();

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Env): Promise<void> {
    const removed = await studios.deleteExpired(env.DB, new Date().toISOString());
    console.log(JSON.stringify({ event: "demo_cleanup", removed }));
  },
} satisfies ExportedHandler<Env>;
