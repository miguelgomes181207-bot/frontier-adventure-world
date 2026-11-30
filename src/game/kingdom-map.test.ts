import { describe, expect, it } from 'vitest';
import { js as Pathfinder } from 'easystarjs';
import { buildGrid, CELL, isWalkable, LOCATIONS, SPAWN } from './kingdom-map';
import { HOUSES, WALLS } from './city-layout';

describe('Aethelgard navigation', () => {
  it('allows the southern gate and green ground', () => {
    expect(isWalkable(SPAWN)).toBe(true);
    expect(isWalkable({ x: 480, y: 712 })).toBe(true);
    expect(isWalkable({ x: 400, y: 756 })).toBe(true);
  });
  it('blocks every house and low wall', () => {
    for (const box of [...HOUSES, ...WALLS]) expect(isWalkable({ x: box.x + box.w / 2, y: box.y + box.h / 2 })).toBe(false);
  });
  it('blocks the keep, fountain and outer map bounds', () => {
    expect(isWalkable({ x: 480, y: 180 })).toBe(false);
    expect(isWalkable({ x: 480, y: 368 })).toBe(false);
    expect(isWalkable({ x: -1, y: 200 })).toBe(false);
    expect(isWalkable({ x: 961, y: 200 })).toBe(false);
  });
  for (const location of LOCATIONS) {
    it(`connects the starting gate to ${location.name}`, () => {
      const finder = new Pathfinder();
      finder.setGrid(buildGrid()); finder.setAcceptableTiles([0]); finder.enableSync();
      let length = 0;
      const start = location.id === 'gate' ? { x: 480, y: 756 } : SPAWN;
      finder.findPath(Math.floor(start.x / CELL), Math.floor(start.y / CELL), Math.floor(location.x / CELL), Math.floor(location.y / CELL), path => { length = path?.length ?? 0; });
      finder.calculate();
      expect(length).toBeGreaterThan(0);
    });
  }
});
