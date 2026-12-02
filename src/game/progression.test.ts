import { describe, expect, it } from "vitest";
import { completeLocation, slotForItem } from "./progression";
const ALL = ["a", "b", "c"];
const start = { xp: 0, level: 1, stat_points: 0, visited: [] as string[] };
describe("missão de exploração", () => {
  it("cada ponto dá 100 XP, sobe 1 nível e 3 pontos", () => {
    expect(completeLocation(start, "a", ALL)).toEqual({ xp: 0, level: 2, stat_points: 3, visited: ["a"] });
  });
  it("repetir um ponto não dá XP", () => {
    const once = completeLocation(start, "a", ALL);
    expect(completeLocation(once, "a", ALL)).toBe(once);
  });
  it("completar todos dá mais 1000 XP", () => {
    const p = ALL.reduce((acc, l) => completeLocation(acc, l, ALL), start);
    expect(p).toEqual({ xp: 0, level: 1 + 3 + 10, stat_points: 39, visited: ALL });
  });
});
describe("equipamento", () => {
  it("armaduras vão no peitoral", () => expect(slotForItem("gibao")).toBe("peitoral"));
  it("poções não equipam", () => expect(slotForItem("pocao_vida")).toBeNull());
});
