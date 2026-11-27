import { describe, expect, it } from 'vitest';
import { js as Pathfinder } from 'easystarjs';
import { buildGrid, CELL, isWalkable, LOCATIONS, SPAWN } from './kingdom-map';

describe('Aethelgard navigation', () => {
  it('blocks sea and castle interiors while allowing the starting gate', () => {
    expect(isWalkable(SPAWN)).toBe(true);
    expect(isWalkable({ x: 720, y: 890 })).toBe(false);
    expect(isWalkable({ x: 490, y: 240 })).toBe(false);
  });
  for (const location of LOCATIONS) {
    it(`connects the starting gate to ${location.name}`, () => {
      const finder = new Pathfinder();
      finder.setGrid(buildGrid()); finder.setAcceptableTiles([0]); finder.enableSync();
      let length = 0;
      const start = location.id === 'gate' ? { x: 565, y: 755 } : SPAWN;
      finder.findPath(Math.floor(start.x / CELL), Math.floor(start.y / CELL), Math.floor(location.x / CELL), Math.floor(location.y / CELL), path => { length = path?.length ?? 0; });
      finder.calculate();
      expect(length).toBeGreaterThan(0);
    });
  }
});
