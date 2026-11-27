import { describe, expect, it } from "vitest";
import { cartTotal, CLASSES, ITEMS, RACES, STARTING_GOLD } from "./data";

describe("loja inicial", () => {
  it("soma os preços", () => expect(cartTotal(["espadao", "peitoral"])).toBe(140));
  it("ouro inicial é 120", () => expect(STARTING_GOLD).toBe(120));
  const prices = { espadao: 60, machado: 55, adaga: 30, espada: 35, lanca: 50, cajado: 50, arco: 55, manoplas: 35, totem: 45, escudo: 40, tunica: 35, gibao: 55, peitoral: 80, pocao_vida: 20, pocao_mana: 20, oleo: 25, acido: 30, antidoto: 15 };
  it("tem os 18 itens com os preços enviados", () => {
    expect(Object.fromEntries(ITEMS.map((i) => [i.id, i.price]))).toEqual(prices);
  });
});

const expectedRaces = [
  { id: "humano", name: "Humano", attributes: { atq: 2, def: 2, agi: 2, int: 2 }, description: "Adaptável e versátil, sem especialização extrema." },
  { id: "elfo", name: "Elfo", attributes: { atq: 1, def: 1, agi: 4, int: 2 }, description: "Ágil e afinidade arcana, mas corpo leve e frágil." },
  { id: "anao", name: "Anão", attributes: { atq: 3, def: 3, agi: 1, int: 1 }, description: "Resistente e forte, porém lento e pouco diplomático." },
  { id: "orc", name: "Orc", attributes: { atq: 4, def: 2, agi: 1, int: 1 }, description: "Força bruta e resistência, mas pouco acadêmico e intimidador." },
  { id: "tritao", name: "Tritão", attributes: { atq: 1, def: 1, agi: 4, int: 2 }, description: "Veloz na água e místico, mais frágil fora do mar." },
  { id: "gnomo", name: "Gnomo", attributes: { atq: 0, def: 1, agi: 3, int: 4 }, description: "Mente inventiva e ágil, mas de pouca força física." },
  { id: "draconato", name: "Draconato", attributes: { atq: 3, def: 3, agi: 0, int: 2 }, description: "Escamas protetoras e presença forte, mas baixa agilidade." },
  { id: "celestial", name: "Celestial", attributes: { atq: 1, def: 2, agi: 2, int: 3 }, description: "Presença radiante e afinidade divina, com foco místico em vez de força bruta." },
  { id: "gigante", name: "Gigante", attributes: { atq: 4, def: 4, agi: 0, int: 0 }, description: "Colossal e resistente a impactos, mas lento e pouco racional." },
  { id: "goblin", name: "Goblin", attributes: { atq: 1, def: 1, agi: 5, int: 1 }, description: "Rápido e traiçoeiro, porém frágil e malvisto." },
  { id: "elfo_negro", name: "Elfo Negro", attributes: { atq: 1, def: 1, agi: 3, int: 3 }, description: "Reflexos rápidos e magia sombria, com desconfiança social." },
  { id: "quimera", name: "Quimera", attributes: { atq: 3, def: 2, agi: 2, int: 1 }, description: "Híbrido humano-animal com instinto e força, menos foco acadêmico." },
  { id: "gargula", name: "Gárgula", attributes: { atq: 2, def: 4, agi: 1, int: 1 }, description: "Corpo de pedra resistente, mas pesado e de aspecto assustador." },
  { id: "golem", name: "Golem", attributes: { atq: 3, def: 4, agi: 0, int: 1 } },
  { id: "fada", name: "Fada", attributes: { atq: 0, def: 0, agi: 3, int: 5 }, description: "Magia inata e agilidade altíssimas, mas extremamente frágil." },
  { id: "ciborgue", name: "Ciborgue", attributes: { atq: 2, def: 3, agi: 2, int: 1 }, description: "Implantes reforçam defesa e força, mas reduzem social e dependem de energia/manutenção." },
  { id: "vampiro", name: "Vampiro", attributes: { atq: 2, def: 0, agi: 3, int: 3 }, description: "Veloz, místico e sedutor, mas com baixa resistência física." },
  { id: "homem_fera", name: "Homem-Fera", attributes: { atq: 3, def: 2, agi: 3, int: 0 }, description: "Explosão física e instinto animal, com menor controle racional." },
] as const;

describe("raças", () => {
  it("oferece 18 raças, com Golem no lugar do Povo-Lagarto", () => {
    expect(RACES).toHaveLength(18);
    expect(RACES.some((r) => (r.id as string) === "povo_lagarto")).toBe(false);
  });

  for (const expected of expectedRaces) {
    it(`${expected.name} tem os atributos e a descrição enviados`, () => {
      expect(RACES.find((race) => race.id === expected.id)).toMatchObject(expected);
    });
  }
});

const expectedClasses = [
  ["colosso", "Colosso", 5, 3, 2], ["tita_duplo", "Titã Duplo", 5, 2, 2], ["espadachim_leve", "Espadachim Leve", 2, 2, 1],
  ["laminas_gemeas", "Lâminas Gêmeas", 2, 1, 1], ["guardiao", "Guardião", 4, 5, 2], ["ceifador_agil", "Ceifador Ágil", 3, 2, 3],
  ["arcanista", "Arcanista", 1, 1, 5], ["lutador_marcial", "Lutador Marcial", 3, 3, 0], ["mistico_corporal", "Místico Corporal", 2, 2, 2],
  ["alquimista_combate", "Alquimista de Combate", 1, 2, 4], ["atirador", "Atirador", 2, 1, 5], ["domador_invocador", "Domador / Invocador", 1, 2, 4],
] as const;

describe("classes", () => {
  it("oferece exatamente as 12 classes enviadas", () => expect(CLASSES).toHaveLength(12));
  for (const [id, name, forca, resistencia, alcance] of expectedClasses) {
    it(`${name} tem Força ${forca}, Resistência ${resistencia}, Alcance ${alcance}`, () => {
      expect(CLASSES.find((c) => c.id === id)).toMatchObject({ name, attributes: { forca, resistencia, alcance } });
    });
  }
});
