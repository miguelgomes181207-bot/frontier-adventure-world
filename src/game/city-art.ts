import { CITY_HEIGHT, CITY_WIDTH, FOUNTAIN, HOUSES, KEEP, PAVING, TREES, WALLS, type CityBox } from './city-layout';

// Original pixel assets, using the same rectangle layers as the hero sprites.
export type CityPixel = CityBox & { token: string };
export function cityPixels(): CityPixel[] {
  const pixels: CityPixel[] = [];
  const rect = (x: number, y: number, w: number, h: number, token: string) => pixels.push({ x, y, w, h, token: `--city-${token}` });
  rect(0, 0, CITY_WIDTH, CITY_HEIGHT, 'grass');
  for (let y = 4; y < CITY_HEIGHT; y += 16) for (let x = 4; x < CITY_WIDTH; x += 16) {
    const n = (x * 13 + y * 7) % 37;
    rect(x + n % 8, y + n % 6, 2, 3, n % 3 ? 'grass-light' : 'grass-dark');
    if (n % 5 === 0) rect(x + 3, y + 4, 3, 1, 'grass-dark');
  }
  // Stone foundation; each staggered paving stone is hand-shaped in pixels.
  rect(PAVING.x - 4, PAVING.y - 4, PAVING.w + 8, PAVING.h + 12, 'stone-dark');
  rect(440, 688, 80, 112, 'stone-dark');
  const pave = (box: CityBox) => {
    for (let y = box.y; y < box.y + box.h; y += 12) for (let x = box.x; x < box.x + box.w; x += 16) {
      const offset = ((y - box.y) / 12) % 2 ? 8 : 0;
      const left = Math.max(box.x, x - offset), width = Math.min(14, box.x + box.w - left);
      rect(left, y, width, 10, (x + y) % 5 ? 'stone' : 'stone-alt');
      rect(left + 1, y, width - 2, 1, 'stone-light');
    }
  };
  pave(PAVING); pave({ x: 442, y: 692, w: 76, h: 108 });
  // Central square and fountain.
  rect(432, 328, 96, 80, 'stone-dark');
  rect(436, 332, 88, 72, 'stone-light');
  rect(440, 336, 80, 64, 'stone-alt');
  const f = FOUNTAIN;
  rect(f.x + 2, f.y + 5, f.w, f.h, 'shadow');
  rect(f.x, f.y, f.w, f.h, 'stone-dark');
  rect(f.x + 2, f.y + 2, 44, 42, 'stone-light');
  rect(f.x + 6, f.y + 6, 36, 32, 'water-dark');
  rect(f.x + 8, f.y + 8, 32, 26, 'water');
  for (const [x, y] of [[12, 12], [24, 24], [10, 29], [29, 14]]) rect(f.x + (x ?? 0), f.y + (y ?? 0), 8, 2, 'water-light');
  rect(474, 346, 12, 28, 'stone-dark'); rect(476, 344, 8, 28, 'stone-light');
  rect(470, 342, 20, 6, 'stone'); rect(472, 340, 16, 3, 'stone-light');
  // Homes: slate, wine-red tile and moss roofs; exposed timber and lit windows.
  for (const home of HOUSES) {
    const { x, y, w, h, variant } = home;
    const roof = ['roof-slate', 'roof-red', 'roof-moss'][variant] ?? 'roof-slate';
    rect(x + 4, y + 8, w + 5, h + 4, 'shadow');
    rect(x + 4, y + 32, w - 8, h - 32, 'timber-dark');
    rect(x + 8, y + 36, w - 16, h - 40, 'plaster');
    rect(x + 8, y + 72, w - 16, 12, 'plaster-dark');
    for (const offset of [8, 36, 64]) rect(x + offset, y + 36, 4, 48, 'timber');
    rect(x + 8, y + 58, w - 16, 4, 'timber');
    // Stepped gable roof, not a smooth vector triangle.
    for (let row = 0; row < 8; row++) {
      const inset = 28 - row * 4;
      rect(x + inset, y + row * 4, w - inset * 2, 4, 'roof-dark');
      rect(x + inset + 2, y + row * 4, w - inset * 2 - 4, 3, roof);
      for (let tx = x + inset + 8; tx < x + w - inset - 3; tx += 12) rect(tx, y + row * 4, 1, 3, 'roof-dark');
    }
    rect(x - 4, y + 32, w + 8, 4, 'roof-dark');
    rect(x - 2, y + 32, w + 4, 1, 'roof-light');
    rect(x + 58, y + 8, 10, 16, 'stone-dark'); rect(x + 60, y + 8, 6, 13, 'stone');
    rect(x + 57, y + 6, 12, 3, 'stone-light');
    for (const offset of [14, 52]) {
      rect(x + offset, y + 44, 14, 18, 'timber-dark');
      rect(x + offset + 2, y + 46, 10, 12, 'window');
      rect(x + offset + 6, y + 46, 2, 12, 'timber');
      rect(x + offset, y + 60, 14, 3, 'timber');
    }
    rect(x + 31, y + 64, 18, 24, 'timber-dark');
    rect(x + 33, y + 66, 14, 20, 'door'); rect(x + 36, y + 67, 1, 19, 'timber');
    rect(x + 44, y + 76, 2, 2, 'metal');
    rect(x + 28, y + 88, 24, 3, 'stone-light');
    rect(x + 30, y + 91, 20, 3, 'stone');
  }
  // Small stone keep at the head of the main avenue.
  rect(KEEP.x + 4, KEEP.y + 8, KEEP.w + 4, KEEP.h, 'shadow');
  rect(KEEP.x, KEEP.y + 16, KEEP.w, KEEP.h - 16, 'stone-dark');
  for (let y = KEEP.y + 18; y < KEEP.y + KEEP.h; y += 10) for (let x = KEEP.x + 2; x < KEEP.x + KEEP.w - 2; x += 16) rect(x, y, 14, 8, 'stone');
  for (const x of [KEEP.x, KEEP.x + 72]) {
    rect(x, KEEP.y, 24, 96, 'stone-dark'); rect(x + 2, KEEP.y + 4, 20, 86, 'stone-alt');
    for (let ox = 0; ox < 24; ox += 8) rect(x + ox, KEEP.y - 4, 4, 10, 'stone-light');
    rect(x + 9, KEEP.y + 24, 6, 16, 'timber-dark');
  }
  rect(464, 174, 32, 42, 'timber-dark'); rect(466, 178, 28, 38, 'door');
  for (let x = 470; x < 494; x += 6) rect(x, 178, 2, 38, 'timber');
  rect(452, 136, 8, 24, 'banner'); rect(500, 136, 8, 24, 'banner');
  rect(464, 216, 32, 4, 'stone-light');
  // Low perimeter walls with masonry, cap stones and a southern gate.
  for (const wall of WALLS) {
    rect(wall.x + 3, wall.y + 8, wall.w, wall.h, 'shadow');
    rect(wall.x, wall.y, wall.w, wall.h, 'stone-dark');
    for (let y = wall.y + 2; y < wall.y + wall.h; y += 6) for (let x = wall.x + 2; x < wall.x + wall.w - 2; x += 12) rect(x, y, Math.min(10, wall.x + wall.w - x - 2), 4, 'stone');
    rect(wall.x, wall.y, wall.w, 3, 'stone-light');
  }
  for (const x of [88, 424, 520, 848]) {
    rect(x - 2, 696, 20, 28, 'stone-dark'); rect(x, 698, 16, 22, 'stone'); rect(x - 2, 694, 20, 4, 'stone-light');
  }
  // Trees around the grassy edge, each built with stepped leaf clusters.
  for (const tree of TREES) {
    const { x, y } = tree;
    rect(x + 4, y + 30, 28, 10, 'grass-dark'); rect(x + 14, y + 22, 6, 18, 'timber-dark'); rect(x + 16, y + 24, 2, 14, 'timber');
    rect(x + 8, y, 16, 6, 'leaf-dark'); rect(x + 4, y + 6, 24, 8, 'leaf-dark'); rect(x, y + 14, 32, 12, 'leaf-dark'); rect(x + 4, y + 26, 24, 5, 'leaf-dark');
    rect(x + 8, y + 3, 14, 7, 'leaf'); rect(x + 4, y + 11, 22, 10, 'leaf'); rect(x + 7, y + 20, 17, 7, 'leaf');
    rect(x + 10, y + 5, 8, 3, 'leaf-light'); rect(x + 5, y + 13, 8, 3, 'leaf-light');
  }
  // Lanterns and planting boxes leave the main streets clear.
  for (const y of [260, 456, 632]) for (const x of [416, 536]) {
    rect(x, y, 3, 16, 'timber-dark'); rect(x - 3, y - 4, 9, 8, 'metal'); rect(x - 1, y - 2, 5, 4, 'window');
  }
  return pixels;
}