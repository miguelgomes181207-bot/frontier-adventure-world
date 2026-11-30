// Browser-only: this module is loaded dynamically from the mounted game view.
import * as Phaser from 'phaser';
import { js as Pathfinder } from 'easystarjs';
import { cityPixels } from './city-art';
import { buildGrid, CELL, isWalkable, LOCATIONS, MAP_HEIGHT, MAP_WIDTH, SPAWN, type Location, type Point } from './kingdom-map';
import { spriteRects } from './sprite-model';
import type { Appearance } from './appearance';

export type KingdomControls = {
  direction: Point;
  paused: boolean;
  destination: Point | null;
};
export type EngineCallbacks = {
  ready: () => void;
  error: () => void;
  position: (point: Point, location: Location | null) => void;
  interact: (location: Location) => void;
};

export function mountKingdom(parent: HTMLElement, controls: KingdomControls, callbacks: EngineCallbacks, hero: { race: string; appearance: Appearance }) {
  const computed = getComputedStyle(parent);
  const color = (token: string) => {
    const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
    const context = canvas.getContext('2d');
    if (!context) return 0;
    context.fillStyle = computed.getPropertyValue(token).trim(); context.fillRect(0, 0, 1, 1);
    const pixel = context.getImageData(0, 0, 1, 1).data;
    return ((pixel[0] ?? 0) << 16) + ((pixel[1] ?? 0) << 8) + (pixel[2] ?? 0);
  };
  const colors = { hero: color('--scene-hero'), skin: color('--scene-skin'), ink: color('--scene-ink'), marker: color('--scene-marker'), light: color('--scene-light') };
  let lastPosition = 0;
  class KingdomScene extends Phaser.Scene {
    private actor?: Phaser.GameObjects.Container;
    private targetRing?: Phaser.GameObjects.Arc;
    private keys: Record<string, Phaser.Input.Keyboard.Key> | undefined;
    private route: Point[] = [];
    private finder = new Pathfinder();
    private near: Location | null = null;
    private ready = false;
    constructor() { super('Aethelgard'); }
    create() {
      const surface = document.createElement('canvas');
      surface.width = MAP_WIDTH; surface.height = MAP_HEIGHT;
      const brush = surface.getContext('2d');
      if (!brush) { callbacks.error(); return; }
      const palette = new Map<string, string>();
      for (const p of cityPixels()) {
        let fill = palette.get(p.token);
        if (!fill) { fill = computed.getPropertyValue(p.token).trim(); palette.set(p.token, fill); }
        brush.fillStyle = fill; brush.fillRect(p.x, p.y, p.w, p.h);
      }
      this.textures.addCanvas('city', surface);
      this.add.image(0, 0, 'city').setOrigin(0);
      this.finder.setGrid(buildGrid());
      this.finder.setAcceptableTiles([0]);
      this.finder.enableDiagonals();
      this.finder.disableCornerCutting();
      this.finder.enableSync();
      for (const location of LOCATIONS) {
        const marker = this.add.circle(location.x, location.y, 5, colors.marker).setStrokeStyle(2, colors.ink);
        this.add.circle(location.x, location.y, 10).setStrokeStyle(1, colors.marker, 0.65);
        marker.setInteractive(new Phaser.Geom.Circle(0, 0, 18), Phaser.Geom.Circle.Contains);
        marker.on('pointerdown', () => { if (!controls.paused) this.walkTo(location); });
      }
      this.targetRing = this.add.circle(SPAWN.x, SPAWN.y, 8).setStrokeStyle(1, colors.light).setVisible(false);
      const shadow = this.add.ellipse(0, 2, 13, 5, colors.ink, 0.5);
      const body = this.add.graphics();
      for (const p of spriteRects(hero.race, hero.appearance)) {
        body.fillStyle(parseInt(p.c.slice(1), 16), p.o ?? 1).fillRect(p.x - 16, p.y - 48, p.w, p.h);
      }
      body.setScale(0.85);
      this.actor = this.add.container(SPAWN.x, SPAWN.y, [shadow, body]).setDepth(100);
      this.cameras.main.setBounds(0, 0, MAP_WIDTH, MAP_HEIGHT);
      this.cameras.main.setZoom(2);
      this.cameras.main.roundPixels = true;
      this.cameras.main.startFollow(this.actor, true, 0.1, 0.1);
      this.keys = this.input.keyboard?.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,E') as Record<string, Phaser.Input.Keyboard.Key> | undefined;
      this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (controls.paused) return;
        const world = pointer.positionToCamera(this.cameras.main) as Phaser.Math.Vector2;
        this.walkTo(world);
      });
      this.input.on('wheel', (_p: unknown, _objects: unknown, _dx: number, dy: number) => {
        if (!controls.paused) this.cameras.main.setZoom(Phaser.Math.Clamp(this.cameras.main.zoom - dy * 0.001, 1, 2.8));
      });
      this.ready = true;
      callbacks.ready();
      this.publish();
    }
    private walkTo(point: Point) {
      if (!this.actor || !isWalkable(point)) return;
      this.finder.findPath(Math.floor(this.actor.x / CELL), Math.floor(this.actor.y / CELL), Math.floor(point.x / CELL), Math.floor(point.y / CELL), path => {
        if (!path) return;
        this.route = path.slice(1).map(p => ({ x: p.x * CELL + CELL / 2, y: p.y * CELL + CELL / 2 }));
        this.targetRing?.setPosition(point.x, point.y).setVisible(true);
      });
      this.finder.calculate();
    }
    private publish() {
      if (!this.actor) return;
      this.near = LOCATIONS.find(p => Math.hypot(p.x - (this.actor?.x ?? 0), p.y - (this.actor?.y ?? 0)) < 23) ?? null;
      callbacks.position({ x: this.actor.x, y: this.actor.y }, this.near);
    }
    override update(time: number, delta: number) {
      if (!this.ready || !this.actor || controls.paused) return;
      if (controls.destination) { this.walkTo(controls.destination); controls.destination = null; }
      const down = (key: string) => this.keys?.[key]?.isDown ? 1 : 0;
      let dx = down('D') + down('RIGHT') - down('A') - down('LEFT') + controls.direction.x;
      let dy = down('S') + down('DOWN') - down('W') - down('UP') + controls.direction.y;
      const step = 65 * Math.min(delta, 50) / 1000;
      if (dx || dy) { this.route = []; this.targetRing?.setVisible(false); }
      else {
        const target = this.route[0];
        if (target) {
          dx = target.x - this.actor.x; dy = target.y - this.actor.y;
          if (Math.hypot(dx, dy) < step) { this.actor.setPosition(target.x, target.y); this.route.shift(); dx = 0; dy = 0; }
        } else this.targetRing?.setVisible(false);
      }
      const magnitude = Math.hypot(dx, dy);
      if (magnitude > 0) {
        const next = { x: this.actor.x + dx / magnitude * step, y: this.actor.y + dy / magnitude * step };
        if (isWalkable(next)) this.actor.setPosition(next.x, next.y);
      }
      if (time - lastPosition > 100) { this.publish(); lastPosition = time; }
      const e = this.keys?.['E'];
      if (e && Phaser.Input.Keyboard.JustDown(e) && this.near) callbacks.interact(this.near);
    }
  }
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, width: parent.clientWidth, height: parent.clientHeight,
     transparent: true, scene: KingdomScene, render: { antialias: false, pixelArt: true, roundPixels: true },
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.CENTER_BOTH },
    input: { keyboard: true, touch: true },
  });
  return () => game.destroy(true);
}
