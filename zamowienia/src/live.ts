// K3: zmiany na żywo (ADR 0003). Jeden Durable Object na zamówienie (nazwa z tokenu, src/routes/realtime.ts) trzyma połączenia
// WebSocket panelu florysty i strony statusu tego zamówienia i rozsyła im zmiany (tryb pokazowy: nikt nie widzi cudzych zamówień).
// Tag tokenu na połączeniu zostaje jako druga zapora.
// API hibernacji: obiekt nie zużywa czasu, gdy nic się nie dzieje (darmowy plan Cloudflare).
import { DurableObject } from "cloudflare:workers";

export type LiveMsg =
  | { type: "status"; token: string; status: string; label: string; step: number; next: string | null; at: string }
  | { type: "paid"; token: string; number: string; at: string };

export class Board extends DurableObject {
  /** Otwarcie połączenia: token i rola (panel lub status) sprawdza wcześniej Worker. */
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

  /** Rozesłanie zmiany do wszystkich otwartych kart tego zamówienia; zwraca liczbę odbiorców. */
  async notify(msg: LiveMsg): Promise<number> {
    const sockets = this.ctx.getWebSockets(`t:${msg.token}`);
    const data = JSON.stringify(msg);
    let sent = 0;
    for (const ws of sockets) {
      try { ws.send(data); sent += 1; } catch { /* zamknięte połączenie: pomijamy */ }
    }
    return sent;
  }

  /** Utrzymanie połączenia: klient wysyła „ping” co kilkadziesiąt sekund. */
  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (message === "ping") ws.send("pong");
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code, "koniec"); } catch { /* już zamknięte */ }
  }
}
