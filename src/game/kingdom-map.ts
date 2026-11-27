export type Point = { x: number; y: number };
export const MAP_WIDTH = 768;
export const MAP_HEIGHT = 1029;
export const CELL = 4;
export const SPAWN: Point = { x: 526, y: 698 };

// Coordinates are in the illustrated map's logical 768 × 1029 space.
const streets: Point[][] = [
  [{ x: 565, y: 755 }, SPAWN, { x: 490, y: 658 }, { x: 454, y: 611 }, { x: 418, y: 563 }, { x: 381, y: 514 }, { x: 345, y: 476 }, { x: 324, y: 431 }, { x: 292, y: 375 }, { x: 267, y: 319 }, { x: 235, y: 255 }],
  [{ x: 345, y: 476 }, { x: 294, y: 516 }, { x: 247, y: 559 }, { x: 204, y: 622 }, { x: 179, y: 674 }],
  [{ x: 345, y: 476 }, { x: 405, y: 443 }, { x: 475, y: 439 }, { x: 566, y: 419 }, { x: 614, y: 384 }, { x: 621, y: 365 }],
  [{ x: 405, y: 443 }, { x: 405, y: 404 }, { x: 424, y: 373 }],
  [{ x: 294, y: 516 }, { x: 276, y: 489 }, { x: 268, y: 472 }],
  [{ x: 324, y: 431 }, { x: 291, y: 427 }, { x: 271, y: 414 }],
];

export const LOCATIONS = [
  { id: 'gate', name: 'Portão do Reino', x: 526, y: 698, speaker: 'Sentinela do portão', text: 'Bem-vindo a Aethelgard, viajante. As muralhas guardam a cidade, mas o mundo além delas não oferece a mesma proteção. O mercado fica ao norte, pela avenida principal.' },
  { id: 'market', name: 'Mercado Central', x: 345, y: 476, speaker: 'Mercadora da praça', text: 'Aethelgard recebe caravanas de todo o continente. Guarde suas moedas: uma boa lâmina vale mais que um bolso cheio quando a estrada escurece.' },
  { id: 'guild', name: 'Guilda de Guerreiros', x: 271, y: 414, speaker: 'Mestre da guilda', text: 'Toda raça tem sua força. Toda arma exige disciplina. Quando o reino convocar seus aventureiros, será aqui que sua jornada de combate começará.' },
  { id: 'temple', name: 'Templo Divino', x: 268, y: 472, speaker: 'Guardião do templo', text: 'Entre em paz. Sob estas torres, os habitantes de Aethelgard buscam abrigo e esperança. Até os seres nascidos longe deste reino têm um lugar aqui.' },
  { id: 'castle', name: 'Castelo de Aethelgard', x: 424, y: 373, speaker: 'Guarda real', text: 'O castelo está sob a proteção da guarda real. A audiência com a coroa ainda não foi autorizada. Explore a cidade enquanto aguarda notícias.' },
  { id: 'harbor', name: 'Porto do Reino', x: 565, y: 755, speaker: 'Capitão do porto', text: 'Além destas águas estão as costas fragmentadas e terras que poucos ousam visitar. Por enquanto, os navios permanecem ancorados.' },
] as const;
export type Location = (typeof LOCATIONS)[number];

function segmentDistance(p: Point, a: Point, b: Point) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
}
export function isWalkable(p: Point) {
  return streets.some(street => street.some((a, index) => {
    const b = street[index + 1];
    return b ? segmentDistance(p, a, b) <= 9 : false;
  }));
}
export function buildGrid() {
  return Array.from({ length: Math.ceil(MAP_HEIGHT / CELL) }, (_, y) =>
    Array.from({ length: Math.ceil(MAP_WIDTH / CELL) }, (_, x) => isWalkable({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 }) ? 0 : 1));
}
