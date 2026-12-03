import { describe, expect, it } from "vitest";
import { completeLocation, equipmentStats, slotForItem, slotsForItem } from "./progression";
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
  it("cada região concede seu próprio bônus de 1000 XP", () => {
    const forestIds = ["f1", "f2", "f3"];
    const kingdom = ALL.reduce((acc, l) => completeLocation(acc, l, ALL, forestIds), start);
    const forest = forestIds.reduce((acc, l) => completeLocation(acc, l, ALL, forestIds), kingdom);
    expect(kingdom).toEqual({ xp: 0, level: 14, stat_points: 39, visited: ALL });
    expect(forest).toEqual({ xp: 0, level: 27, stat_points: 78, visited: [...ALL, ...forestIds] });
  });
  it("explorar a floresta não repete o bônus do reino", () => {
    const forestIds = ["f1", "f2", "f3"];
    const kingdom = ALL.reduce((acc, l) => completeLocation(acc, l, ALL, forestIds), start);
    const forest = completeLocation(kingdom, "f1", ALL, forestIds);
    expect(forest).toEqual({ xp: 0, level: 15, stat_points: 42, visited: [...ALL, "f1"] });
  });
});
describe("equipamento", () => {
  it("armaduras vão no peitoral", () => expect(slotForItem("gibao")).toBe("peitoral"));
  it("armas e escudos podem ir em qualquer mão", () => {
    expect(slotsForItem("espada")).toEqual(["mao_esquerda", "mao_direita"]);
    expect(slotsForItem("escudo")).toEqual(["mao_esquerda", "mao_direita"]);
  });
  it("poções não equipam", () => expect(slotForItem("pocao_vida")).toBeNull());
  it("soma os bônus de armas e armaduras equipadas", () => {
    expect(equipmentStats({ peitoral: "peitoral", mao_esquerda: "espadao", mao_direita: "escudo" })).toEqual({ atq: 1, def: 3, agi: 0, int: 0 });
  });
  it("cajado e arco aumentam Inteligência e Agilidade", () => {
    expect(equipmentStats({ mao_esquerda: "cajado", mao_direita: "arco" })).toEqual({ atq: 0, def: 0, agi: 1, int: 1 });
  });
});
