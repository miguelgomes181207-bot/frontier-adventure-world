export const STARTING_GOLD = 100;

export const RACES = [
  { id: "humano", name: "Humano", bonus: "+1 em todos os atributos", flaw: "Sem afinidade especial", lore: "Teimosos e adaptáveis, sobrevivem onde outros perecem." },
  { id: "elfo", name: "Elfo", bonus: "+3 Agilidade", flaw: "-2 Força", lore: "Antigos guardiões das florestas que agora apodrecem." },
  { id: "anao", name: "Anão", bonus: "+3 Defesa", flaw: "-2 Agilidade", lore: "Forjados na pedra, juram nunca recuar." },
  { id: "orc", name: "Orc", bonus: "+3 Força", flaw: "-2 Magia", lore: "Exilados das terras queimadas, famintos por glória." },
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
