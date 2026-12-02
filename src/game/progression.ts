import { ITEMS } from "./data";

// Mirrors complete_location / equip_item in SQL; keep both in sync.
export const XP_PER_LOCATION = 100;
export const QUEST_BONUS_XP = 1000;
export const XP_PER_LEVEL = 100;
export const POINTS_PER_LEVEL = 3;
export const STAT_KEYS = ["atq", "def", "agi", "int"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export const STAT_NAMES: Record<StatKey, string> = { atq: "Força", def: "Defesa", agi: "Agilidade", int: "Inteligência" };

const HAND_ITEMS = ["espadao", "machado", "adaga", "espada", "lanca", "cajado", "arco", "manoplas", "totem", "escudo"] as const;
export const EQUIP_SLOTS = [
  { id: "colar", name: "Colar", items: [] },
  { id: "capacete", name: "Capacete", items: [] },
  { id: "anel", name: "Anel", items: [] },
  { id: "peitoral", name: "Peitoral", items: ["tunica", "gibao", "peitoral"] },
  { id: "luvas", name: "Luvas", items: [] },
  { id: "calca", name: "Calça", items: [] },
  { id: "botas", name: "Botas", items: [] },
  { id: "acessorio", name: "Acessório", items: [] },
  { id: "mao_esquerda", name: "Mão esquerda", items: HAND_ITEMS },
  { id: "mao_direita", name: "Mão direita", items: HAND_ITEMS },
] as const satisfies readonly { id: string; name: string; items: readonly string[] }[];
export type EquipSlot = (typeof EQUIP_SLOTS)[number]["id"];

export function slotsForItem(item: string): EquipSlot[] {
  return EQUIP_SLOTS.filter(s => (s.items as readonly string[]).includes(item)).map(s => s.id);
}
export function slotForItem(item: string): EquipSlot | null {
  return slotsForItem(item)[0] ?? null;
}

export function equipmentStats(equipment: Record<string, unknown>): Record<StatKey, number> {
  const total: Record<StatKey, number> = { atq: 0, def: 0, agi: 0, int: 0 };
  for (const id of Object.values(equipment)) {
    const item = ITEMS.find(i => i.id === id);
    if (item) for (const key of STAT_KEYS) total[key] += item.stats[key];
  }
  return total;
}
export function formatItemStats(id: string) {
  const item = ITEMS.find(i => i.id === id);
  if (!item) return "";
  return STAT_KEYS.filter(key => item.stats[key] > 0).map(key => `+${item.stats[key]} ${STAT_NAMES[key]}`).join(" · ");
}

export type Progress = { xp: number; level: number; stat_points: number; visited: string[] };
export function completeLocation(p: Progress, location: string, kingdomLocations: readonly string[], forestLocations: readonly string[] = []): Progress {
  const group = forestLocations.includes(location) ? forestLocations : kingdomLocations;
  if (!group.includes(location) || p.visited.includes(location)) return p;
  const visited = [...p.visited, location];
  let xp = p.xp + XP_PER_LOCATION + (group.every(l => visited.includes(l)) ? QUEST_BONUS_XP : 0);
  let level = p.level, stat_points = p.stat_points;
  while (xp >= XP_PER_LEVEL) { xp -= XP_PER_LEVEL; level++; stat_points += POINTS_PER_LEVEL; }
  return { xp, level, stat_points, visited };
}
