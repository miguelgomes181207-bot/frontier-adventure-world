// Single logical model for pixel art, collisions, navigation and the atlas.
export type CityBox = { x: number; y: number; w: number; h: number };
export const CITY_WIDTH = 960;
export const CITY_HEIGHT = 1160;
export const FOREST_TOP = 800;
export const PAVING: CityBox = { x: 96, y: 80, w: 768, h: 624 };
export const HOUSES = [128, 256, 368, 544, 656, 768].flatMap((x, col) =>
  [128, 312, 504].map((y, row) => ({ x, y, w: 80, h: 88, variant: (col + row) % 3 })));
export const KEEP: CityBox = { x: 432, y: 104, w: 96, h: 112 };
export const FOUNTAIN: CityBox = { x: 456, y: 344, w: 48, h: 48 };
export const WALLS: CityBox[] = [
  { x: 88, y: 64, w: 784, h: 16 },
  { x: 88, y: 80, w: 16, h: 624 }, { x: 856, y: 80, w: 16, h: 624 },
  { x: 88, y: 704, w: 352, h: 16 }, { x: 520, y: 704, w: 352, h: 16 },
];
export const TREES: CityBox[] = [
  ...[32, 176, 320, 608, 752, 896].map(x => ({ x, y: 12, w: 32, h: 40 })),
  ...[120, 264, 408, 552, 696].flatMap(y => [{ x: 24, y, w: 32, h: 40 }, { x: 904, y, w: 32, h: 40 }]),
  ...[128, 288, 640, 800].map(x => ({ x, y: 748, w: 32, h: 40 })),
];
// Dense edges and small groves frame open, connected trails through the forest.
export const FOREST_TREES: CityBox[] = [
  ...[824, 1064].flatMap(y => [32, 128, 224, 704, 800, 896].map(x => ({ x, y, w: 32, h: 40 }))),
  ...[920, 1000, 1120].flatMap(y => [{ x: 32, y, w: 32, h: 40 }, { x: 880, y, w: 32, h: 40 }]),
  ...[192, 336, 592, 736].map(x => ({ x, y: 904, w: 32, h: 40 })),
  ...[144, 272, 656, 784].map(x => ({ x, y: 1016, w: 32, h: 40 })),
  ...[192, 336, 592, 736].map(x => ({ x, y: 1120, w: 32, h: 40 })),
  ...[400, 528].map(x => ({ x, y: 864, w: 32, h: 40 })),
  ...[384, 544].map(x => ({ x, y: 1036, w: 32, h: 40 })),
];
export const OBSTACLES: CityBox[] = [...HOUSES, KEEP, FOUNTAIN, ...WALLS, ...TREES, ...FOREST_TREES];
export function contains(box: CityBox, x: number, y: number, margin = 0) {
  return x >= box.x - margin && x <= box.x + box.w + margin && y >= box.y - margin && y <= box.y + box.h + margin;
}
