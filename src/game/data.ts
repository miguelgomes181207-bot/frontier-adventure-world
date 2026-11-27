export const STARTING_GOLD = 100;

export const RACE_ATTRIBUTES = [
  { id: "atq", label: "ATQ" },
  { id: "def", label: "DEF" },
  { id: "agi", label: "AGI" },
  { id: "int", label: "INT" },
] as const;

export const RACES = [
  {
    id: "humano",
    name: "Humano",
    attributes: { atq: 2, def: 2, agi: 2, int: 2 },
    description: "Adaptável e versátil, sem especialização extrema.",
  },
  {
    id: "elfo",
    name: "Elfo",
    attributes: { atq: 1, def: 1, agi: 4, int: 2 },
    description: "Ágil e afinidade arcana, mas corpo leve e frágil.",
  },
  {
    id: "anao",
    name: "Anão",
    attributes: { atq: 3, def: 3, agi: 1, int: 1 },
    description: "Resistente e forte, porém lento e pouco diplomático.",
  },
  {
    id: "orc",
    name: "Orc",
    attributes: { atq: 4, def: 2, agi: 1, int: 1 },
    description: "Força bruta e resistência, mas pouco acadêmico e intimidador.",
  },
  {
    id: "tritao",
    name: "Tritão",
    attributes: { atq: 1, def: 1, agi: 4, int: 2 },
    description: "Veloz na água e místico, mais frágil fora do mar.",
  },
  {
    id: "gnomo",
    name: "Gnomo",
    attributes: { atq: 0, def: 1, agi: 3, int: 4 },
    description: "Mente inventiva e ágil, mas de pouca força física.",
  },
  {
    id: "draconato",
    name: "Draconato",
    attributes: { atq: 3, def: 3, agi: 0, int: 2 },
    description: "Escamas protetoras e presença forte, mas baixa agilidade.",
  },
  {
    id: "celestial",
    name: "Celestial",
    attributes: { atq: 1, def: 2, agi: 2, int: 3 },
    description: "Presença radiante e afinidade divina, com foco místico em vez de força bruta.",
  },
  {
    id: "gigante",
    name: "Gigante",
    attributes: { atq: 4, def: 4, agi: 0, int: 0 },
    description: "Colossal e resistente a impactos, mas lento e pouco racional.",
  },
  {
    id: "goblin",
    name: "Goblin",
    attributes: { atq: 1, def: 1, agi: 5, int: 1 },
    description: "Rápido e traiçoeiro, porém frágil e malvisto.",
  },
  {
    id: "elfo_negro",
    name: "Elfo Negro",
    attributes: { atq: 1, def: 1, agi: 3, int: 3 },
    description: "Reflexos rápidos e magia sombria, com desconfiança social.",
  },
  {
    id: "quimera",
    name: "Quimera",
    attributes: { atq: 3, def: 2, agi: 2, int: 1 },
    description: "Híbrido humano-animal com instinto e força, menos foco acadêmico.",
  },
  {
    id: "gargula",
    name: "Gárgula",
    attributes: { atq: 2, def: 4, agi: 1, int: 1 },
    description: "Corpo de pedra resistente, mas pesado e de aspecto assustador.",
  },
  {
    id: "povo_lagarto",
    name: "Povo-Lagarto",
    attributes: { atq: 2, def: 3, agi: 2, int: 1 },
    description: "Couro escamoso e instinto predador, com pouca empatia social.",
  },
  {
    id: "fada",
    name: "Fada",
    attributes: { atq: 0, def: 0, agi: 3, int: 5 },
    description: "Magia inata e agilidade altíssimas, mas extremamente frágil.",
  },
  {
    id: "ciborgue",
    name: "Ciborgue",
    attributes: { atq: 2, def: 3, agi: 2, int: 1 },
    description: "Implantes reforçam defesa e força, mas reduzem social e dependem de energia/manutenção.",
  },
  {
    id: "vampiro",
    name: "Vampiro",
    attributes: { atq: 2, def: 0, agi: 3, int: 3 },
    description: "Veloz, místico e sedutor, mas com baixa resistência física.",
  },
  {
    id: "homem_fera",
    name: "Homem-Fera",
    attributes: { atq: 3, def: 2, agi: 3, int: 0 },
    description: "Explosão física e instinto animal, com menor controle racional.",
  },
] as const;

export const CLASSES = [
  { id: "guerreiro", name: "Guerreiro", desc: "Linha de frente, aguenta golpes e devolve com aço.", weapons: ["espada", "maca", "escudo"] },
  { id: "mago", name: "Mago", desc: "Domina feitiços proibidos a um preço alto.", weapons: ["cajado"] },
  { id: "ladino", name: "Ladino", desc: "Ataca das sombras, rápido e letal.", weapons: ["adaga", "arco"] },
  { id: "clerigo", name: "Clérigo", desc: "Cura aliados e queima mortos-vivos com luz.", weapons: ["maca", "escudo"] },
] as const;

export const ITEMS = [
  { id: "capuz", name: "Capuz de Lã", type: "Roupa", price: 15 },
  { id: "tunica", name: "Túnica de Viajante", type: "Roupa", price: 20 },
  { id: "botas", name: "Botas Gastas", type: "Roupa", price: 10 },
  { id: "couro", name: "Armadura de Couro", type: "Armadura", price: 40 },
  { id: "malha", name: "Cota de Malha", type: "Armadura", price: 70 },
  { id: "escudo", name: "Escudo de Madeira", type: "Armadura", price: 35 },
  { id: "adaga", name: "Adaga Enferrujada", type: "Arma", price: 25 },
  { id: "espada", name: "Espada Curta", type: "Arma", price: 45 },
  { id: "maca", name: "Maça de Ferro", type: "Arma", price: 40 },
  { id: "cajado", name: "Cajado de Freixo", type: "Arma", price: 40 },
  { id: "arco", name: "Arco Curto", type: "Arma", price: 50 },
] as const;

export function cartTotal(ids: readonly string[]) {
  return ids.reduce((s, id) => s + (ITEMS.find((i) => i.id === id)?.price ?? 0), 0);
}
