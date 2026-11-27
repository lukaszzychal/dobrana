// Poddomena „Powiadomienia na żywo” (K3): otwarcie WebSocket dla panelu i strony statusu, tylko dla istniejącego tokenu.
import { orders } from "../db/orders";
import { TOKEN_RE } from "../domain/status";
import { NOT_FOUND, type App, type Env } from "../env";
import type { LiveMsg } from "../live";

/** Jeden Durable Object na zamówienie: brak wspólnego wąskiego gardła, a odbiorcy zmiany to z definicji tylko ten token. */
const boardFor = (env: Env, token: string) => env.BOARD?.get(env.BOARD.idFromName(`zamowienie:${token}`));

/** Port powiadomień w produkcji (w testach podmieniany). */
export const notifyBoard = async (env: Env, msg: LiveMsg) => { await boardFor(env, msg.token)?.notify(msg); };

export function registerRealtime(app: App) {
  app.get("/live", async (c) => {
    const token = c.req.query("t") ?? "";
    if (c.req.header("Upgrade") !== "websocket") return c.json({ error: "Oczekiwano połączenia WebSocket." }, 426);
    if (!TOKEN_RE.test(token) || !(await orders.exists(c.env.DB, token))) return c.json(NOT_FOUND, 404);
    const board = boardFor(c.env, token);
    return board ? board.fetch(c.req.raw) : c.json({ error: "Połączenie na żywo jest niedostępne." }, 503);
  });
}
