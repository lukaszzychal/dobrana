import { describe, expect, it } from "vitest";
import { MINE_MAX, parseMine } from "./mine";

const tok = (c: string) => c.repeat(32);
describe("My orders: token list from the link and storage", () => {
  it("drops invalid tokens and duplicates, keeps order", () => {
    expect(parseMine(`${tok("a")},zly,${tok("b")},${tok("a")}`)).toEqual([tok("a"), tok("b")]);
    expect(parseMine([tok("c"), 7, null, tok("c")])).toEqual([tok("c")]);
  });
  it("at most MINE_MAX, empty without data", () => {
    expect(parseMine("0123456789abcdef".split("").map(tok))).toHaveLength(MINE_MAX);
    expect(parseMine(null)).toEqual([]);
    expect(parseMine("")).toEqual([]);
  });
});
