import { CLOTH_COLORS, EYE_COLORS, HAIR_COLORS, UNCLOTHED_STYLE, hexOf, skinOf, type Appearance, type Sex } from "./appearance";
import { BODY_BASE } from "./body-base";

// Pixel-art hero on a 32x48 grid. The body comes from the player-supplied base sprites
// (body-base.ts); clothes, hair and race traits are painted onto that silhouette so they fit it.
type R = { x: number; y: number; w: number; h: number; c: string; o?: number };
const W = 32, H = 48;

export function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}
const rr = (x: number, y: number, w: number, h: number, c: string, o?: number): R => (o === undefined ? { x, y, w, h, c } : { x, y, w, h, c, o });

/** Body landmarks for each base sprite (grid coordinates). */
const ANATOMY = {
  m: { headTop: 1, headL: 9, headR: 22, chin: 15, shoulder: 17, chest: 22, waist: 29, legStart: 32, knee: 37, ankle: 42, eyeY: 9, eyeL: 14, eyeR: 19, mouthY: 13, mouthX: 16, earX: 10, hand: 28 },
  f: { headTop: 2, headL: 10, headR: 22, chin: 16, shoulder: 18, chest: 22, waist: 29, legStart: 33, knee: 37, ankle: 42, eyeY: 10, eyeL: 13, eyeR: 17, mouthY: 14, mouthX: 16, earX: 11, hand: 28 },
} as const;
type Anat = (typeof ANATOMY)[Sex];
type Part = "head" | "torso" | "armL" | "armR" | "leg";
const TONE: Record<string, number> = { d: 0.74, m: 0.88, l: 1, h: 1.1 };

function partOf(sex: Sex, x: number, y: number): Part {
  const a = ANATOMY[sex];
  if (y <= a.chin) return "head";
  if (y >= a.legStart) return "leg";
  if (sex === "m") {
    if (x <= (y < 24 ? 10 : 9)) return "armL";
    if (y >= 21 && x >= (y >= 28 ? 24 : 23)) return "armR";
  } else {
    if (x <= (y < 22 ? 9 : 10)) return "armL";
    if (y >= 22 && x >= 24) return "armR";
  }
  return "torso";
}

type Cell = { c: string; o?: number };
class Canvas {
  cells: (Cell | undefined)[] = new Array(W * H);
  back: R[] = [];
  set(x: number, y: number, c: string, o?: number) { if (x >= 0 && x < W && y >= 0 && y < H) this.cells[y * W + x] = o === undefined ? { c } : { c, o }; }
  rect(x: number, y: number, w: number, h: number, c: string) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); }
  rects(): R[] {
    const out: R[] = [...this.back];
    for (let y = 0; y < H; y++) {
      let x = 0;
      while (x < W) {
        const cell = this.cells[y * W + x];
        if (!cell) { x++; continue; }
        let w = 1;
        while (x + w < W && this.cells[y * W + x + w]?.c === cell.c && this.cells[y * W + x + w]?.o === cell.o) w++;
        out.push(rr(x, y, w, 1, cell.c, cell.o));
        x += w;
      }
    }
    return out;
  }
}

const hash = (x: number, y: number, k: number) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0) % 100;

export function spriteRects(race: string, ap: Appearance): R[] {
  const sex = ap.sex === "f" ? "f" : "m";
  const base = BODY_BASE[sex];
  const A: Anat = ANATOMY[sex];
  const px = (x: number, y: number) => base[y]?.[x] ?? ".";
  const inBody = (x: number, y: number) => px(x, y) !== ".";
  const cv = new Canvas();
  const skin = skinOf(ap.skin);
  const s = skin.hex, so = shade(s, 0.3);
  const hair = hexOf(HAIR_COLORS, ap.hair);
  const eye = hexOf(EYE_COLORS, ap.eyes);
  const cx = Math.round((A.headL + A.headR) / 2);

  // Behind the body: wings, halo.
  if (race === "fada") cv.back.push(rr(A.headL - 7, A.shoulder - 2, 7, 11, "#cfe8ff", 0.55), rr(A.headR + 1, A.shoulder - 2, 7, 11, "#cfe8ff", 0.55), rr(A.headL - 5, A.shoulder + 9, 5, 5, "#e8d0ff", 0.5), rr(A.headR + 1, A.shoulder + 9, 5, 5, "#e8d0ff", 0.5));
  if (race === "gargula") {
    const wing = shade(s, 0.7);
    for (const [x0, dir] of [[A.headL - 1, -1], [A.headR + 1, 1]] as const) for (let i = 0; i < 6; i++) {
      const x = x0 + dir * i, top = A.shoulder - 3 + Math.floor(i / 2), len = 11 - i;
      cv.rect(x, top, 1, len, i === 5 ? so : wing); cv.set(x, top - 1, so); cv.set(x, top + len, so);
    }
  }

  // Skin body from the base sprite.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = px(x, y);
    if (t === ".") continue;
    cv.set(x, y, t === "#" ? so : shade(s, TONE[t] ?? 1));
  }
  const skinPx = (x: number, y: number) => { const t = px(x, y); return t !== "." && t !== "#"; };

  // Ears and race head traits.
  if (["elfo", "elfo_negro", "fada", "vampiro", "gnomo"].includes(race)) { cv.set(A.headL - 1, A.eyeY - 1, s); cv.set(A.headL - 2, A.eyeY - 2, s); cv.set(A.headL - 1, A.eyeY - 2, so); cv.set(A.headL - 2, A.eyeY - 1, so); cv.set(A.headL, A.eyeY, s); }
  if (race === "homem_fera") for (const x of [A.headL + 1, A.headR - 3]) { cv.rect(x, A.headTop - 1, 3, 2, s); cv.set(x + 1, A.headTop - 2, so); cv.set(x + 1, A.headTop - 1, shade(s, 0.6)); }

  // Skin textures, kept inside the silhouette.
  const scatter = (k: number, rate: number, c: string, rows?: [number, number]) => {
    for (let y = rows?.[0] ?? 0; y <= (rows?.[1] ?? H - 1); y++) for (let x = 0; x < W; x++) if (skinPx(x, y) && hash(x, y, k) < rate) cv.set(x, y, c);
  };
  if (skin.texture === "stone") { scatter(1, 9, shade(s, 0.6)); scatter(2, 5, shade(s, 1.2)); }
  else if (skin.texture === "orc") scatter(3, 7, shade(s, 0.8));
  else if (skin.texture === "scales") { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (skinPx(x, y) && (x + y * 2) % 4 === 0 && y % 2 === 0) cv.set(x, y, shade(s, 0.8)); }
  else if (skin.texture === "fur") { scatter(4, 14, shade(s, 0.75)); for (let x = A.mouthX - 1; x <= A.mouthX + 2; x++) cv.set(x, A.mouthY - 1, shade(s, 1.2)); }
  else if (skin.texture === "cyber") {
    const metal = "#9aa4ae", joint = "#3c444c", glow = "#20f0e0";
    for (let y = A.shoulder; y < A.legStart; y++) for (let x = 0; x < W; x++) if (partOf(sex, x, y) === "armL" && inBody(x, y)) cv.set(x, y, px(x, y) === "#" ? "#2a3036" : shade(metal, TONE[px(x, y)] ?? 1));
    for (let x = 0; x < 12; x++) for (const y of [A.shoulder + 5, A.shoulder + 10]) if (skinPx(x, y) && partOf(sex, x, y) === "armL") cv.set(x, y, joint);
    cv.set(A.earX + 1, A.eyeY - 1, metal); cv.set(A.earX + 1, A.eyeY, joint); cv.set(A.earX + 2, A.eyeY + 1, metal); cv.set(A.earX + 1, A.eyeY - 3, glow);
    for (let y = A.chest - 3; y < A.chest + 2; y++) for (let x = cx + 1; x < cx + 4; x++) if (skinPx(x, y)) cv.set(x, y, y === A.chest - 1 ? joint : metal);
    cv.set(cx + 2, A.chest, glow); cv.set(cx + 2, A.chest + 1, glow);
  }

  // Clothing helper: paints body pixels that match the filter with the garment colour, keeping shading.
  const garment = (hex: string, keep: (x: number, y: number, p: Part) => boolean) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const t = px(x, y);
      if (t === "." || !keep(x, y, partOf(sex, x, y))) continue;
      cv.set(x, y, t === "#" ? shade(hex, 0.4) : shade(hex, TONE[t] ?? 1));
    }
  };
  /** Fills each row between the outermost body pixels (skirts, robes), with an outline at the ends. */
  const span = (hex: string, y0: number, y1: number, grow = 0) => {
    for (let y = y0; y <= y1; y++) {
      let l = -1, r = -1;
      for (let x = 0; x < W; x++) if (inBody(x, y) && (partOf(sex, x, y) === "leg" || partOf(sex, x, y) === "torso")) { if (l < 0) l = x; r = x; }
      if (l < 0) continue;
      l -= grow; r += grow;
      for (let x = l + 1; x < r; x++) cv.set(x, y, shade(hex, x < cx ? 0.95 : 0.85));
      cv.set(l, y, shade(hex, 0.4)); cv.set(r, y, shade(hex, 0.4));
      if (y === y1) for (let x = l; x <= r; x++) cv.set(x, y + 1, shade(hex, 0.4));
    }
  };
  const row = (y: number, c: string, filter: (p: Part) => boolean = (p) => p === "torso") => { for (let x = 0; x < W; x++) if (skinPx(x, y) && filter(partOf(sex, x, y))) cv.set(x, y, c); };
  const isArm = (p: Part) => p === "armL" || p === "armR";

  // Boots
  const bc = hexOf(CLOTH_COLORS, ap.bootsColor);
  const bootTop = [A.ankle + 3, A.ankle, A.ankle - 2, A.ankle - 4, A.knee, A.knee + 1, A.ankle - 3, A.knee - 1, A.ankle - 4, A.ankle - 2, H][ap.boots] ?? A.ankle;
  if (ap.boots === 0) {
    garment(bc, (_x, y) => y >= H - 3);
    row(A.ankle + 1, shade(bc, 0.8), (p) => p === "leg");
  } else if (ap.boots !== UNCLOTHED_STYLE) {
    garment(bc, (_x, y, p) => p === "leg" && y >= bootTop);
    row(H - 3, shade(bc, 0.6), (p) => p === "leg");
    if (ap.boots === 5) { row(bootTop, shade(bc, 1.25), (p) => p === "leg"); row(bootTop + 1, shade(bc, 1.25), (p) => p === "leg"); }
    if (ap.boots === 6) { row(bootTop, "#e6dcc8", (p) => p === "leg"); row(bootTop + 1, "#d6cab4", (p) => p === "leg"); }
    if (ap.boots === 7) for (let y = bootTop + 1; y < H - 3; y += 3) row(y, shade(bc, 1.3), (p) => p === "leg");
    if (ap.boots === 8) for (let y = bootTop + 1; y < H - 3; y += 2) for (let x = 0; x < W; x++) if (skinPx(x, y) && partOf(sex, x, y) === "leg" && hash(x, 0, 9) % 3 === 0) cv.set(x, y, "#e6dcc8");
    if (ap.boots === 9) row(A.ankle, "#d8b040", (p) => p === "leg");
  }

  // Pants
  const pc = hexOf(CLOTH_COLORS, ap.pantsColor);
  const cuff = Math.min([A.legStart + 3, A.ankle - 4, A.ankle, A.ankle, A.ankle, 0, 0, A.ankle, A.ankle, A.ankle][ap.pants] ?? A.ankle, bootTop - 1);
  const legs = (to: number) => garment(pc, (_x, y, p) => (p === "torso" || p === "leg") && y >= A.waist && y <= to);
  const belt = () => { row(A.waist, "#3a2414"); cv.set(cx, A.waist, "#d8b040"); cv.set(cx + 1, A.waist, "#d8b040"); };
  switch (ap.pants) {
    case UNCLOTHED_STYLE:
      garment(pc, (x, y, p) => (p === "torso" || p === "leg") && y >= A.waist + 1 && y <= A.legStart + (sex === "m" ? 1 : 0) && (sex === "m" || y < A.legStart || Math.abs(x - cx) < 4));
      row(A.waist + 1, shade(pc, 1.3));
      break;
    case 5: legs(A.legStart); span(pc, A.legStart - 2, A.legStart + 4, 1); row(A.waist, shade(pc, 0.7)); break;
    case 6: legs(A.legStart); span(pc, A.legStart - 2, Math.min(A.ankle - 1, bootTop - 1), 1); row(A.waist, shade(pc, 0.7)); break;
    case 4: case 8:
      legs(cuff); span(pc, A.legStart - 1, A.legStart, 0);
      if (ap.pants === 8) for (const y of [cuff - 1, cuff]) row(y, shade(pc, 0.7), (p) => p === "leg");
      break;
    default:
      legs(cuff);
      if (ap.pants === 3) for (const y of [A.knee - 1, A.knee, A.knee + 1]) row(y, y === A.knee ? "#a4abb2" : "#8c939a", (p) => p === "leg");
      if (ap.pants === 7) for (let y = A.legStart; y <= cuff; y++) for (let x = 0; x < W; x++) if (x % 2 === 0 && skinPx(x, y)) cv.set(x, y, shade(pc, 1.3));
      if (ap.pants === 0 || ap.pants === 1 || ap.pants === 9) belt();
  }

  // Shirt
  const cc = hexOf(CLOTH_COLORS, ap.shirtColor), cdk = shade(cc, 0.72), linen = "#e2d8bf", gold = "#d8b040";
  const top = (hex: string, sleeve: number, hem = A.waist - 1) => garment(hex, (_x, y, p) => y >= A.shoulder - 1 && ((p === "torso" && y <= hem) || (p === "leg" && y <= hem) || (isArm(p) && y <= sleeve)));
  const shortS = A.shoulder + 4, longS = A.hand - 1;
  switch (ap.shirt) {
    case UNCLOTHED_STYLE:
      if (sex === "f") { garment(cc, (_x, y, p) => p === "torso" && y >= A.chest - 2 && y <= A.chest); row(A.chest, cdk); }
      break;
    case 0: garment(cc, (x, y, p) => p === "torso" && y >= A.shoulder + 1 && y < A.waist && (y > A.shoulder + 2 || Math.abs(x - cx) > 2)); break;
    case 1: top(cc, shortS); for (let x = cx - 1; x <= cx + 1; x++) cv.set(x, A.shoulder, s); break;
    case 2: top(cc, longS); row(longS, cdk, isArm); break;
    case 3: top(cc, longS, A.legStart + 3); span(cc, A.legStart, A.legStart + 3); row(A.waist - 1, "#3a2414"); cv.set(cx, A.waist - 1, gold); break;
    case 4:
      top(linen, shortS);
      garment(cc, (x, y, p) => p === "torso" && y >= A.shoulder && y < A.waist && Math.abs(x - cx) > 0);
      for (let y = A.chest - 3; y < A.waist; y += 2) cv.set(cx - 1, y, cdk);
      break;
    case 5:
      top(cc, longS, A.legStart);
      for (let y = A.shoulder + 1; y <= A.legStart; y += 3) row(y, cdk, (p) => p !== "head" && p !== "leg");
      row(A.shoulder, shade(cc, 1.2), isArm);
      break;
    case 6: top(cc, longS, A.legStart + 6); span(cc, A.legStart, A.legStart + 6, 1); for (let y = A.shoulder; y <= A.legStart + 6; y++) cv.set(cx, y, cdk); break;
    case 7:
      top(cc, longS, A.ankle); span(cc, A.waist, A.ankle - 1, 1);
      for (let y = A.shoulder; y < A.ankle; y++) cv.set(cx, y, gold);
      row(longS, gold, isArm); for (let x = 0; x < W; x++) if (cv.cells[A.ankle * W + x]?.c === shade(cc, 0.4)) cv.set(x, A.ankle - 1, gold);
      break;
    case 8:
      top(linen, shortS);
      garment(cc, (_x, y, p) => p === "torso" && y >= A.chest && y < A.waist);
      for (let y = A.chest + 1; y < A.waist; y += 2) { cv.set(cx, y, "#e6dcc8"); cv.set(cx + 1, y + 1, "#e6dcc8"); }
      break;
    default:
      top(linen, A.shoulder + 7);
      garment(cc, (x, y, p) => (p === "torso" || p === "leg") && y >= A.chest - 2 && y <= A.legStart + 6 && Math.abs(x - cx) <= 4);
      for (let y = A.legStart + 1; y <= A.legStart + 6; y++) { cv.set(cx - 5, y, shade(cc, 0.4)); cv.set(cx + 5, y, shade(cc, 0.4)); for (let x = cx - 4; x <= cx + 4; x++) cv.set(x, y, shade(cc, 0.9)); }
      for (let x = cx - 5; x <= cx + 5; x++) cv.set(x, A.legStart + 7, shade(cc, 0.4));
      row(A.waist - 2, cdk);
      cv.set(cx - 3, A.chest - 4, cc); cv.set(cx + 3, A.chest - 4, cc);
  }

  // Face
  const glow = ap.eyes.startsWith("brilho") || ap.eyes === "ciano";
  const brow = race === "golem" || race === "gargula" ? shade(s, 0.55) : shade(hair, 0.7);
  const white = glow ? eye : "#f4f4f4";
  const ey = A.eyeY;
  for (const ex of [A.eyeL, A.eyeR]) {
    if (ap.expression === "sonolento") { cv.set(ex, ey + 1, white); cv.set(ex + 1, ey + 1, eye); cv.set(ex, ey, shade(s, 0.75)); cv.set(ex + 1, ey, shade(s, 0.75)); }
    else { cv.set(ex, ey, white); cv.set(ex, ey + 1, white); cv.set(ex + 1, ey, glow ? eye : eye); cv.set(ex + 1, ey + 1, glow ? eye : shade(eye, 0.7)); }
    const by = ap.expression === "surpreso" ? ey - 3 : ap.expression === "serio" ? ey - 1 : ey - 2;
    if (ap.expression === "bravo") { cv.set(ex, ey - 2, brow); cv.set(ex + 1, ey - 1, brow); }
    else { cv.set(ex, by, brow); cv.set(ex + 1, by, brow); }
  }
  if (glow) cv.back.length, cv.set(A.eyeL - 1, ey, eye, 0.5), cv.set(A.eyeR + 2, ey, eye, 0.5);
  const mouth = shade(s, 0.55), mx = A.mouthX, my = A.mouthY;
  const mouths: Record<string, [number, number, string?][]> = {
    neutro: [[mx, my], [mx + 1, my]],
    sorriso: [[mx - 1, my - 1], [mx, my], [mx + 1, my], [mx + 2, my - 1]],
    serio: [[mx - 1, my], [mx, my], [mx + 1, my], [mx + 2, my]],
    bravo: [[mx - 1, my], [mx, my - 1], [mx + 1, my - 1], [mx + 2, my]],
    surpreso: [[mx, my - 1, "#3a1a1a"], [mx + 1, my - 1, "#3a1a1a"], [mx, my, "#3a1a1a"], [mx + 1, my, "#3a1a1a"]],
    sonolento: [[mx, my]],
  };
  for (const [x, y, c] of mouths[ap.expression] ?? mouths["neutro"] ?? []) cv.set(x, y, c ?? mouth);
  if (race === "orc" || race === "goblin") { cv.set(mx - 1, my + 1, "#f0ead0"); cv.set(mx + 2, my + 1, "#f0ead0"); }
  if (race === "vampiro") { cv.set(mx, my + 1, "#ffffff"); cv.set(mx + 1, my + 1, "#ffffff"); }
  const horn = race === "draconato" ? "#d8cfb0" : race === "gargula" ? shade(s, 0.7) : null;
  if (horn) for (const x of [A.headL + 3, A.headR - 3]) { cv.set(x, A.headTop - 1, horn); cv.set(x, A.headTop - 2, horn); cv.set(x + (x < cx ? -1 : 1), A.headTop - 3, horn); }

  // Hair (a hood covers it)
  const hood = ap.shirt === 6;
  const hs = ap.hairStyle, hline = ey - 3;
  const hairDark = shade(hair, 0.45);
  const headPx = (x: number, y: number) => inBody(x, y) && y <= A.chin;
  const paintHair = (keep: (x: number, y: number) => boolean) => {
    for (let y = 0; y <= A.chin; y++) for (let x = 0; x < W; x++) if (headPx(x, y) && keep(x, y)) cv.set(x, y, px(x, y) === "#" ? hairDark : shade(hair, x < cx ? 0.9 : 1.05));
  };
  if (!hood && hs !== 0) {
    if (hs === 8) {
      paintHair((x, y) => y <= hline && Math.abs(x - cx) <= 1);
      cv.rect(cx - 1, A.headTop - 2, 3, 2, hair); cv.set(cx - 2, A.headTop - 1, hairDark); cv.set(cx + 2, A.headTop - 1, hairDark);
    } else {
      paintHair((x, y) => y <= hline || ((x <= A.headL + 1 || x >= A.headR - 1) && y <= ey + (hs === 6 ? 3 : 0)));
      for (let x = A.headL + 3; x <= A.headR - 4; x++) cv.set(x, A.headTop + 1, shade(hair, 1.25));
    }
    if (hs === 2) for (const x of [A.headL + 2, A.headL + 5, cx, A.headR - 5, A.headR - 2]) { cv.set(x, A.headTop - 1, hair); cv.set(x, A.headTop, hair); }
    if (hs === 3) for (let x = A.headL + 2; x < cx + 2; x++) { cv.set(x, hline + 1, hair); if (x < cx - 1) cv.set(x, hline + 2, hair); }
    if (hs === 4) { cv.rect(cx - 2, A.headTop - 3, 4, 3, hair); cv.rect(cx - 2, A.headTop - 3, 4, 1, hairDark); }
    if (hs === 5) { cv.rect(A.headR + 1, hline, 2, 11, hair); cv.set(A.headR + 3, hline + 2, hairDark); for (let y = hline; y < hline + 11; y += 3) cv.set(A.headR + 2, y, hairDark); }
    if (hs === 6) { cv.rect(A.headL - 1, hline, 2, A.chin - hline + 4, hair); cv.rect(A.headR, hline, 2, A.chin - hline + 4, hair); cv.rect(A.headL - 2, hline + 1, 1, A.chin - hline + 3, hairDark); cv.rect(A.headR + 2, hline + 1, 1, A.chin - hline + 3, hairDark); }
    if (hs === 7) { cv.rect(A.headR, hline + 1, 2, 16, hair); for (let y = hline + 3; y < hline + 17; y += 3) cv.rect(A.headR, y, 2, 1, shade(hair, 0.7)); cv.rect(A.headR + 2, hline + 2, 1, 14, hairDark); }
  }
  if (hood) {
    for (let y = 0; y <= A.chin + 1; y++) for (let x = 0; x < W; x++) {
      const inner = y > hline && x > A.headL + 1 && x < A.headR - 1;
      if (inBody(x, y) && !inner) cv.set(x, y, px(x, y) === "#" ? shade(cc, 0.4) : shade(cc, x < cx ? 0.95 : 0.8));
    }
    for (let x = A.headL; x <= A.headR; x++) cv.set(x, A.headTop - 1, shade(cc, 0.4));
    for (let x = A.headL + 2; x < A.headR - 1; x++) cv.set(x, hline + 1, cdk);
  }
  if (race === "celestial") { for (let x = cx - 4; x <= cx + 4; x++) cv.set(x, A.headTop - 3, "#ffe27a"); cv.set(cx - 5, A.headTop - 2, "#ffe27a"); cv.set(cx + 5, A.headTop - 2, "#ffe27a"); }
  return cv.rects().filter((p) => p.w > 0 && p.h > 0);
}
