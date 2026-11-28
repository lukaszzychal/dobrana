import { describe, expect, it } from "vitest";
import { Board, type LiveMsg } from "./live";

// Fake Durable Object state: tagged connections (like acceptWebSocket with hibernation).
const fakeCtx = (sockets: { tags: string[]; sent: string[]; broken?: boolean }[]) => ({
  getWebSockets: (tag: string) => sockets.filter((s) => s.tags.includes(tag)).map((s) => ({ send: (d: string) => { if (s.broken) throw new Error("closed"); s.sent.push(d); } })),
}) as unknown as DurableObjectState;

describe("Board: broadcasts only to tabs with the same token", () => {
  it("the dashboard and status page of this order get the change, other orders do not", async () => {
    const mine = { tags: ["t:abc", "r:panel"], sent: [] as string[] };
    const mineStatus = { tags: ["t:abc", "r:status"], sent: [] as string[] };
    const other = { tags: ["t:xyz", "r:panel"], sent: [] as string[] };
    const closed = { tags: ["t:abc", "r:status"], sent: [] as string[], broken: true };
    const board = new Board(fakeCtx([mine, mineStatus, other, closed]), {});
    const msg: LiveMsg = { type: "status", token: "abc", status: "preparing", label: "Układane", step: 1, next: "Wydaj kurierowi", at: "2026-11-27T10:00:00.000Z" };
    expect(await board.notify(msg)).toBe(2);
    expect(JSON.parse(mine.sent[0]!)).toEqual(msg);
    expect(mineStatus.sent).toHaveLength(1);
    expect(other.sent).toHaveLength(0);
  });
});
