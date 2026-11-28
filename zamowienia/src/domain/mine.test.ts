import { describe, expect, it } from "vitest";
import { MINE_MAX, parseMine } from "./mine";

const tok = (c: string) => c.repeat(32);
describe("Moje zamówienia: lista tokenów z linku i pamięci", () => {
  it("odrzuca złe tokeny i powtórzenia, zachowuje kolejność", () => {
    expect(parseMine(`${tok("a")},zly,${tok("b")},${tok("a")}`)).toEqual([tok("a"), tok("b")]);
    expect(parseMine([tok("c"), 7, null, tok("c")])).toEqual([tok("c")]);
  });
  it("najwyżej MINE_MAX, pusto bez danych", () => {
    expect(parseMine("0123456789abcdef".split("").map(tok))).toHaveLength(MINE_MAX);
    expect(parseMine(null)).toEqual([]);
    expect(parseMine("")).toEqual([]);
  });
});
