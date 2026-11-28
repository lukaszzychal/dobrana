// K3: live updates (ADR 0003). One Durable Object per order (named after the token, src/routes/realtime.ts) holds the
// WebSocket connections of the florist dashboard and the status page for that order and broadcasts changes to them
// (showcase mode: nobody sees other people's orders). The token tag on each connection stays as a second safeguard.
// Hibernation API: the object uses no compute while idle (Cloudflare free plan).
import { DurableObject } from "cloudflare:workers";

export type LiveMsg =
  | { type: "status"; token: string; status: string; label: string; step: number; next: string | null; at: string }
  | { type: "paid"; token: string; number: string; at: string };

export class Board extends DurableObject {
  /** Opens a connection: the Worker has already checked the token and role (panel or status). */
  async fetch(req: Request): Promise<Response> {
    if (req.headers.get("Upgrade") !== "websocket") return new Response("Oczekiwano połączenia WebSocket.", { status: 426 });
    const url = new URL(req.url);
    const token = url.searchParams.get("t") ?? "";
    const role = url.searchParams.get("rola") === "panel" ? "panel" : "status";
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair) as [WebSocket, WebSocket];
    this.ctx.acceptWebSocket(server, [`t:${token}`, `r:${role}`]);
    return new Response(null, { status: 101, webSocket: client });
  }

  /** Sends a change to every open tab of this order; returns the number of recipients. */
  async notify(msg: LiveMsg): Promise<number> {
    const sockets = this.ctx.getWebSockets(`t:${msg.token}`);
    const data = JSON.stringify(msg);
    let sent = 0;
    for (const ws of sockets) {
      try { ws.send(data); sent += 1; } catch { /* closed connection: skip */ }
    }
    return sent;
  }

  /** Keep-alive: the client sends "ping" every few dozen seconds. */
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (message === "ping") ws.send("pong");
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code, "koniec"); } catch { /* already closed */ }
  }
}
