// Mirrors complete_location / equip_item in SQL; keep both in sync.
export const XP_PER_LOCATION = 100;
export const QUEST_BONUS_XP = 1000;
export const XP_PER_LEVEL = 100;
export const POINTS_PER_LEVEL = 3;
export const STAT_KEYS = ["atq", "def", "agi", "int"] as const;
export type StatKey = (typeof STAT_KEYS)[number];
export const STAT_NAMES: Record<StatKey, string> = { atq: "Força", def: "Defesa", agi: "Agilidade", int: "Inteligência" };

export const EQUIP_SLOTS = [
  { id: "capacete", name: "Capacete", items: [] },
  { id: "peitoral", name: "Peitoral", items: ["tunica", "gibao", "peitoral"] },
  { id: "luvas", name: "Luvas", items: ["manoplas"] },
  { id: "calca", name: "Calça", items: [] },
  { id: "botas", name: "Botas", items: [] },
  { id: "acessorio", name: "Acessório", items: ["escudo", "totem"] },
] as const satisfies readonly { id: string; name: string; items: readonly string[] }[];
export type EquipSlot = (typeof EQUIP_SLOTS)[number]["id"];
export const FUTURE_SLOTS = ["Colar", "Anel"] as const;

export function slotForItem(item: string): EquipSlot | null {
  return EQUIP_SLOTS.find(s => (s.items as readonly string[]).includes(item))?.id ?? null;
}

export type Progress = { xp: number; level: number; stat_points: number; visited: string[] };
export function completeLocation(p: Progress, location: string, allLocations: readonly string[]): Progress {
  if (!allLocations.includes(location) || p.visited.includes(location)) return p;
  const visited = [...p.visited, location];
  let xp = p.xp + XP_PER_LOCATION + (allLocations.every(l => visited.includes(l)) ? QUEST_BONUS_XP : 0);
  let level = p.level, stat_points = p.stat_points;
  while (xp >= XP_PER_LEVEL) { xp -= XP_PER_LEVEL; level++; stat_points += POINTS_PER_LEVEL; }
  return { xp, level, stat_points, visited };
}
