export const STARTING_GOLD = 120;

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
    id: "golem",
    name: "Golem",
    attributes: { atq: 3, def: 4, agi: 0, int: 1 },
    description: "Corpo de pedra animada, muito resistente e forte, mas lento e pouco racional.",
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

export const CLASS_ATTRIBUTES = [
  { id: "forca", label: "Força" },
  { id: "resistencia", label: "Resistência" },
  { id: "alcance", label: "Alcance" },
] as const;

export const CLASSES = [
  { id: "colosso", name: "Colosso", attributes: { forca: 5, resistencia: 3, alcance: 2 }, desc: "Golpes pesados e amplos com armas de duas mãos, priorizando impacto bruto.", weapons: ["espadao", "machado"] },
  { id: "tita_duplo", name: "Titã Duplo", attributes: { forca: 5, resistencia: 2, alcance: 2 }, desc: "Ataques devastadores com duas armas pesadas, exigindo enorme potência física e menos guarda.", weapons: ["espadao", "machado"] },
  { id: "espadachim_leve", name: "Espadachim Leve", attributes: { forca: 2, resistencia: 2, alcance: 1 }, desc: "Combate ágil e preciso de curta distância com armas leves e fáceis de manusear.", weapons: ["espada", "adaga"] },
  { id: "laminas_gemeas", name: "Lâminas Gêmeas", attributes: { forca: 2, resistencia: 1, alcance: 1 }, desc: "Sequências rápidas de golpes próximos com dupla empunhadura, porém com menor proteção.", weapons: ["adaga", "espada"] },
  { id: "guardiao", name: "Guardião", attributes: { forca: 4, resistencia: 5, alcance: 2 }, desc: "Linha de frente inabalável que combina peso ofensivo e defesa máxima.", weapons: ["escudo", "peitoral", "machado"] },
  { id: "ceifador_agil", name: "Ceifador Ágil", attributes: { forca: 3, resistencia: 2, alcance: 3 }, desc: "Usa armas longas e leves (como lanças ou foices) para manter distância sem perder mobilidade.", weapons: ["lanca"] },
  { id: "arcanista", name: "Arcanista", attributes: { forca: 1, resistencia: 1, alcance: 5 }, desc: "Canaliza feitiços à distância com o cajado, compensando a baixa resistência física.", weapons: ["cajado", "pocao_mana"] },
  { id: "lutador_marcial", name: "Lutador Marcial", attributes: { forca: 3, resistencia: 3, alcance: 0 }, desc: "Corpo a corpo puro com socos, chutes e bloqueios a queima-roupa.", weapons: ["manoplas"] },
  { id: "mistico_corporal", name: "Místico Corporal", attributes: { forca: 2, resistencia: 2, alcance: 2 }, desc: "Combina artes marciais com descargas ou projeções mágicas curtas.", weapons: ["manoplas", "cajado"] },
  { id: "alquimista_combate", name: "Alquimista de Combate", attributes: { forca: 1, resistencia: 2, alcance: 4 }, desc: "Lança frascos explosivos, corrosivos ou de efeito em área a média/longa distância.", weapons: ["oleo", "acido"] },
  { id: "atirador", name: "Atirador", attributes: { forca: 2, resistencia: 1, alcance: 5 }, desc: "Especialista em atingir alvos distantes com precisão, mantendo-se afastado do perigo.", weapons: ["arco"] },
  { id: "domador_invocador", name: "Domador / Invocador", attributes: { forca: 1, resistencia: 2, alcance: 4 }, desc: "Coordena aliados ou criaturas à distância enquanto mantém posição segura.", weapons: ["totem"] },
] as const;

export type ItemStats = { atq: number; def: number; agi: number; int: number };
const NO_STATS: ItemStats = { atq: 0, def: 0, agi: 0, int: 0 };

export const ITEMS = [
  { id: "espadao", name: "Espadão de Ferro Bruto", type: "Arma", price: 60, bonus: "+1 Força", stats: { ...NO_STATS, atq: 1 }, desc: "Arma grande e pesada de duas mãos que aumenta o impacto dos golpes físicos." },
  { id: "machado", name: "Machado de Lenhador Reforçado", type: "Arma", price: 55, bonus: "+1 Força", stats: { ...NO_STATS, atq: 1 }, desc: "Arma grande de corte bruto ideal para ataques pesados de curta distância." },
  { id: "adaga", name: "Adaga de Aço Simples", type: "Arma", price: 30, bonus: "+1 Força", stats: { ...NO_STATS, atq: 1 }, desc: "Arma pequena, leve e rápida; pode ser usada em par para ataques sequenciais." },
  { id: "espada", name: "Espada Curta de Treino", type: "Arma", price: 35, bonus: "+1 Força", stats: { ...NO_STATS, atq: 1 }, desc: "Lâmina equilibrada de uma mão para golpes rápidos e precisos." },
  { id: "lanca", name: "Lança de Madeira com Ponta de Ferro", type: "Arma", price: 50, bonus: "+1 Alcance", stats: { ...NO_STATS, agi: 1 }, desc: "Arma longa e leve que permite atingir inimigos mantendo distância segura." },
  { id: "cajado", name: "Cajado de Carvalho Entalhado", type: "Arma", price: 50, bonus: "+1 Alcance", stats: { ...NO_STATS, int: 1 }, desc: "Catalisador básico de madeira que canaliza e projeta magias à distância." },
  { id: "arco", name: "Arco Curto de Caça", type: "Arma", price: 55, bonus: "+1 Alcance", stats: { ...NO_STATS, agi: 1 }, desc: "Arma de longo alcance leve e prática para disparos rápidos." },
  { id: "manoplas", name: "Manoplas de Couro Batido", type: "Arma", price: 35, bonus: "+1 Força", stats: { ...NO_STATS, atq: 1 }, desc: "Proteção reforçada para os punhos que aumenta o impacto de golpes desarmados ou místicos." },
  { id: "totem", name: "Totem de Osso / Apito de Comando", type: "Foco", price: 45, bonus: "+1 Alcance", stats: { ...NO_STATS, int: 1 }, desc: "Foco de invocação que amplia a distância de controle sobre companheiros e criaturas." },
  { id: "escudo", name: "Escudo de Madeira Redondo", type: "Escudo", price: 40, bonus: "+1 Resistência", stats: { ...NO_STATS, def: 1 }, desc: "Escudo leve empunhado em uma mão para bloquear ataques diretos." },
  { id: "tunica", name: "Túnica Acolchoada", type: "Armadura", price: 35, bonus: "+1 Resistência", stats: { ...NO_STATS, def: 1 }, desc: "Veste leve com camadas de tecido grosso que oferece proteção básica sem atrapalhar movimentos." },
  { id: "gibao", name: "Gibão de Couro Curtido", type: "Armadura", price: 55, bonus: "+1 Resistência", stats: { ...NO_STATS, def: 1 }, desc: "Armadura média resistente e flexível para combates dinâmicos." },
  { id: "peitoral", name: "Peitoral de Ferro Simples", type: "Armadura", price: 80, bonus: "+2 Resistência", stats: { ...NO_STATS, def: 2 }, desc: "Armadura pesada de metal que absorve grande parte do dano físico recebido." },
  { id: "pocao_vida", name: "Poção de Vida Menor", type: "Consumível", price: 20, bonus: "", stats: NO_STATS, desc: "Líquido avermelhado de uso único que recupera uma pequena quantidade de vida durante o combate." },
  { id: "pocao_mana", name: "Poção de Energia / Mana Menor", type: "Consumível", price: 20, bonus: "", stats: NO_STATS, desc: "Tônico azulado de uso único que restaura energia para habilidades especiais ou magias." },
  { id: "oleo", name: "Frasco de Óleo Inflamável", type: "Consumível", price: 25, bonus: "", stats: NO_STATS, desc: "Recipiente arremessável que explode em chamas ao atingir o alvo, causando dano em pequena área." },
  { id: "acido", name: "Frasco de Ácido Fraco", type: "Consumível", price: 30, bonus: "", stats: NO_STATS, desc: "Frasco corrosivo de arremesso que danifica a proteção do inimigo, reduzindo sua resistência temporariamente." },
  { id: "antidoto", name: "Antídoto Básico", type: "Consumível", price: 15, bonus: "", stats: NO_STATS, desc: "Solução herbal de uso único que neutraliza venenos fracos e toxinas iniciais." },
] as const;

export function cartTotal(ids: readonly string[]) {
  return ids.reduce((s, id) => s + (ITEMS.find((i) => i.id === id)?.price ?? 0), 0);
}
