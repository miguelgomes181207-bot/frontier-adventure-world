import { CLOTH_COLORS, EYE_COLORS, HAIR_COLORS, UNCLOTHED_STYLE, hexOf, skinOf, type Appearance } from "./appearance";

// Procedural pixel-art hero on a 32x48 grid, drawn as layered SVG rects.
type R = { x: number; y: number; w: number; h: number; c: string; o?: number };
const W = 32, H = 48;

export function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255)}${ch((n >> 8) & 255)}${ch(n & 255)}`;
}
const rr = (x: number, y: number, w: number, h: number, c: string, o?: number): R => (o === undefined ? { x, y, w, h, c } : { x, y, w, h, c, o });
/** Draws parts with a 1px darker outline behind them. */
const group = (parts: R[], outline: string): R[] => [...parts.map((p) => rr(p.x - 1, p.y - 1, p.w + 2, p.h + 2, outline)), ...parts];
const px = (pts: [number, number][], c: string) => pts.map(([x, y]) => rr(x, y, 1, 1, c));

function bodyShape(sex: "m" | "f") {
  const torso = sex === "m" ? [rr(9, 16, 14, 12, "")] : [rr(10, 16, 12, 6, ""), rr(11, 22, 10, 4, ""), rr(10, 26, 12, 2, "")];
  const arms = sex === "m" ? [rr(6, 16, 3, 14, ""), rr(23, 16, 3, 14, "")] : [rr(7, 16, 3, 14, ""), rr(22, 16, 3, 14, "")];
  const legs = [rr(11, 28, 4, 17, ""), rr(17, 28, 4, 17, "")];
  const feet = [rr(10, 45, 5, 2, ""), rr(17, 45, 5, 2, "")];
  return { torso, arms, legs, feet, armL: arms[0] ?? rr(6, 16, 3, 14, ""), armR: arms[1] ?? rr(23, 16, 3, 14, "") };
}
const paint = (parts: R[], c: string) => parts.map((p) => ({ ...p, c }));

export function spriteRects(race: string, a: Appearance): R[] {
  const out: R[] = [];
  const skin = skinOf(a.skin);
  const s = skin.hex, sd = shade(s, 0.8), so = shade(s, 0.5);
  const b = bodyShape(a.sex);
  const hair = hexOf(HAIR_COLORS, a.hair), hd = shade(hair, 0.7);
  const eye = hexOf(EYE_COLORS, a.eyes);

  // Back extras: wings, long hair back.
  if (race === "fada") out.push(rr(1, 15, 7, 11, "#cfe8ff", 0.55), rr(24, 15, 7, 11, "#cfe8ff", 0.55), rr(3, 26, 5, 5, "#e8d0ff", 0.5), rr(24, 26, 5, 5, "#e8d0ff", 0.5));
  if (race === "gargula") out.push(...group([rr(2, 14, 5, 10, shade(s, 0.7)), rr(25, 14, 5, 10, shade(s, 0.7))], so));
  if (race === "celestial") out.push(rr(12, 0, 8, 1, "#ffe27a"), rr(11, 1, 1, 1, "#ffe27a"), rr(20, 1, 1, 1, "#ffe27a"));

  // Body
  const head = rr(11, 4, 10, 10, s), neck = rr(14, 14, 4, 2, s);
  const ears: R[] = [];
  if (["elfo", "elfo_negro", "fada", "vampiro", "gnomo"].includes(race)) ears.push(rr(10, 8, 1, 2, s), rr(9, 7, 1, 1, s), rr(21, 8, 1, 2, s), rr(22, 7, 1, 1, s));
  else ears.push(rr(10, 8, 1, 2, s), rr(21, 8, 1, 2, s));
  if (race === "homem_fera") ears.push(rr(11, 2, 2, 2, s), rr(19, 2, 2, 2, s));
  out.push(...group([...paint([...b.legs, ...b.feet, ...b.arms, ...b.torso], s), neck, head, ...ears], so));
  out.push(...paint(b.legs.map((l) => rr(l.x + 3, l.y, 1, l.h, "")), sd), rr(b.armL.x, b.armL.y, 1, 14, sd), rr(b.armR.x + 2, b.armR.y, 1, 14, sd), rr(19, 5, 2, 8, shade(s, 0.9)));
  if (race === "homem_fera") out.push(rr(11, 2, 1, 1, shade(s, 0.6)), rr(20, 2, 1, 1, shade(s, 0.6)));

  // Skin textures
  if (skin.texture === "stone") {
    const crack = shade(s, 0.6), hi = shade(s, 1.18);
    out.push(...px([[12, 5], [13, 6], [13, 7], [18, 11], [19, 12], [7, 18], [8, 19], [7, 20], [24, 22], [23, 23], [12, 31], [13, 32], [13, 33], [18, 36], [19, 37], [12, 40], [19, 42], [6, 26], [25, 17]], crack));
    out.push(...px([[16, 5], [12, 11], [7, 23], [24, 19], [12, 36], [18, 30], [19, 40], [8, 28]], hi));
  } else if (skin.texture === "orc") {
    out.push(...px([[12, 6], [18, 5], [13, 12], [7, 19], [8, 24], [24, 21], [23, 26], [12, 33], [19, 35], [13, 41], [18, 39]], shade(s, 0.82)));
  } else if (skin.texture === "scales") {
    const sc = shade(s, 0.82);
    const pts: [number, number][] = [];
    for (let y = 16; y < 45; y += 2) for (const l of [...b.arms, ...b.legs]) if (y >= l.y && y < l.y + l.h) pts.push([l.x + ((y / 2) % 2 ? 0 : 2), y]);
    pts.push([12, 5], [14, 5], [16, 5], [18, 5], [13, 6], [17, 6], [19, 6]);
    out.push(...px(pts, sc));
  } else if (skin.texture === "fur") {
    const fc = shade(s, 0.75);
    const pts: [number, number][] = [];
    for (let y = 17; y < 44; y += 3) for (const l of [...b.arms, ...b.legs]) if (y >= l.y && y < l.y + l.h) pts.push([l.x + 1, y]);
    out.push(...px(pts, fc), rr(14, 10, 4, 3, shade(s, 1.2)));
  } else if (skin.texture === "cyber") {
    const metal = "#9aa4ae", joint = "#3c444c", glow = "#20f0e0";
    out.push(rr(b.armL.x, b.armL.y, 3, 14, metal), rr(b.armL.x, b.armL.y + 5, 3, 1, joint), rr(b.armL.x, b.armL.y + 10, 3, 1, joint), rr(b.armL.x + 1, b.armL.y + 2, 1, 2, glow));
    out.push(rr(11, 8, 2, 4, metal), rr(11, 10, 2, 1, joint), rr(12, 5, 1, 3, glow), rr(17, 33, 4, 1, joint), rr(18, 30, 1, 3, glow));
    out.push(rr(18, 17, 3, 6, metal), rr(18, 19, 3, 1, joint), rr(19, 21, 1, 2, glow), rr(12, 23, 3, 1, joint));
  }

  // Boots
  const bc = hexOf(CLOTH_COLORS, a.bootsColor);
  const bootTop = [46, 44, 41, 38, 34, 37, 39, 35, 37, 40, 48][a.boots] ?? 44;
  const boots: R[] = a.boots === 0
    ? [rr(10, 46, 5, 1, bc), rr(17, 46, 5, 1, bc), rr(12, 44, 1, 2, bc), rr(19, 44, 1, 2, bc)]
    : [rr(11, bootTop, 4, 45 - bootTop, bc), rr(17, bootTop, 4, 45 - bootTop, bc), rr(10, 45, 5, 2, bc), rr(17, 45, 5, 2, bc)];
  const bootDetail: R[] = [rr(10, 46, 5, 1, shade(bc, 0.6)), rr(17, 46, 5, 1, shade(bc, 0.6))];
  if (a.boots === 5) bootDetail.push(rr(10, 37, 6, 2, shade(bc, 1.25)), rr(16, 37, 6, 2, shade(bc, 1.25)));
  if (a.boots === 6) bootDetail.push(rr(10, 38, 6, 2, "#e6dcc8"), rr(16, 38, 6, 2, "#e6dcc8"));
  if (a.boots === 7) for (let y = 36; y < 45; y += 3) bootDetail.push(rr(11, y, 4, 1, shade(bc, 1.3)), rr(17, y, 4, 1, shade(bc, 1.3)));
  if (a.boots === 8) for (let y = 38; y < 45; y += 2) bootDetail.push(rr(12 + (y % 4 ? 1 : 0), y, 1, 1, "#e6dcc8"), rr(18 + (y % 4 ? 1 : 0), y, 1, 1, "#e6dcc8"));
  if (a.boots === 9) bootDetail.push(rr(12, 42, 2, 1, "#d8b040"), rr(18, 42, 2, 1, "#d8b040"));
  if (a.boots !== UNCLOTHED_STYLE) out.push(...group(boots, shade(bc, 0.45)), ...bootDetail);

  // Pants
  const pc = hexOf(CLOTH_COLORS, a.pantsColor), pdk = shade(pc, 0.75);
  const len = [33, 38, 44, 44, 44, 0, 0, 44, 41, 44][a.pants] ?? 44;
  const pants: R[] = [rr(10, 26, 12, 3, pc)];
  if (a.pants === 5) pants.push(rr(9, 26, 14, 8, pc));
  else if (a.pants === 6) pants.push(rr(9, 26, 14, 10, pc), rr(8, 36, 16, 8, pc));
  else if (a.pants === 4 || a.pants === 8) pants.push(rr(10, 28, 5, len - 28, pc), rr(17, 28, 5, len - 28, pc));
  else pants.push(rr(11, 28, 4, Math.min(len, bootTop) - 28, pc), rr(17, 28, 4, Math.min(len, bootTop) - 28, pc));
  const pantsDetail: R[] = [];
  if (a.pants === 3) pantsDetail.push(rr(11, 35, 4, 3, "#8c939a"), rr(17, 35, 4, 3, "#8c939a"));
  if (a.pants === 7) for (let x = 11; x < 21; x += 2) if (x !== 15) pantsDetail.push(rr(x, 29, 1, 15, shade(pc, 1.3)));
  if (a.pants === 8) pantsDetail.push(rr(11, 41, 4, 3, pdk), rr(17, 41, 4, 3, pdk));
  if (a.pants === 9 || a.pants === 0 || a.pants === 1) pantsDetail.push(rr(10, 26, 12, 1, "#3a2414"), rr(15, 26, 2, 1, "#d8b040"));
  if (a.pants === 6 || a.pants === 5) pantsDetail.push(rr(9, 26, 14, 1, pdk));
  if (a.pants !== 5 && a.pants !== 6) pantsDetail.push(rr(15, 29, 2, Math.max(0, Math.min(len, bootTop) - 29), "#00000000"));
  if (a.pants === UNCLOTHED_STYLE) {
    const underwear = a.sex === "m"
      ? [rr(10, 26, 12, 4, pc), rr(11, 30, 4, 2, pc), rr(17, 30, 4, 2, pc)]
      : [rr(10, 26, 12, 2, pc), rr(11, 28, 10, 1, pc), rr(13, 29, 6, 1, pc), rr(14, 30, 4, 1, pc)];
    out.push(...group(underwear, shade(pc, 0.45)), rr(10, 26, 12, 1, shade(pc, 1.3)));
  } else out.push(...group(pants, shade(pc, 0.45)), ...pantsDetail, rr(16, 29, 1, 3, pdk));

  // Shirt
  const cc = hexOf(CLOTH_COLORS, a.shirtColor), cdk = shade(cc, 0.72), linen = "#e2d8bf";
  const torso = paint(b.torso, cc);
  const short = (c: string) => [rr(b.armL.x, 16, 3, 4, c), rr(b.armR.x, 16, 3, 4, c)];
  const long = (c: string, to = 27) => [rr(b.armL.x, 16, 3, to - 15, c), rr(b.armR.x, 16, 3, to - 15, c)];
  const shirt: R[] = [];
  const detail: R[] = [];
  switch (a.shirt) {
    case UNCLOTHED_STYLE:
      if (a.sex === "f") {
        shirt.push(rr(10, 19, 5, 3, cc), rr(17, 19, 5, 3, cc), rr(15, 20, 2, 1, cc));
        detail.push(rr(11, 17, 1, 2, cc), rr(20, 17, 1, 2, cc), rr(10, 21, 5, 1, cdk), rr(17, 21, 5, 1, cdk));
      }
      break;
    case 0: shirt.push(...torso.map((t) => (t.y === 16 ? { ...t, y: 18, h: t.h - 2 } : t)), rr(12, 16, 2, 2, cc), rr(18, 16, 2, 2, cc)); break;
    case 1: shirt.push(...torso, ...short(cc)); detail.push(rr(15, 16, 2, 2, s)); break;
    case 2: shirt.push(...torso, ...long(cc)); detail.push(rr(b.armL.x, 26, 3, 1, cdk), rr(b.armR.x, 26, 3, 1, cdk), rr(14, 16, 4, 1, s)); break;
    case 3: shirt.push(...torso, ...long(cc), rr(10, 27, 12, 5, cc)); detail.push(rr(10, 25, 12, 1, "#3a2414"), rr(15, 25, 2, 1, "#d8b040"), rr(15, 16, 2, 3, s)); break;
    case 4: shirt.push(...torso, ...short(linen)); detail.push(rr(15, 16, 2, 11, linen), rr(14, 19, 1, 1, cdk), rr(17, 21, 1, 1, cdk), rr(14, 23, 1, 1, cdk)); break;
    case 5:
      shirt.push(...torso, ...long(cc), rr(b.armL.x - 1, 15, 5, 3, cc), rr(b.armR.x - 1, 15, 5, 3, cc), rr(10, 27, 12, 3, cc));
      for (let y = 18; y < 30; y += 3) detail.push(rr(10, y, 12, 1, cdk));
      break;
    case 6:
      shirt.push(...torso, ...long(cc), rr(9, 27, 14, 8, cc));
      detail.push(rr(16, 17, 1, 18, cdk));
      break;
    case 7:
      shirt.push(...torso, rr(b.armL.x - 1, 16, 4, 13, cc), rr(b.armR.x, 16, 4, 13, cc), rr(9, 27, 14, 9, cc), rr(8, 36, 16, 7, cc));
      detail.push(rr(15, 17, 2, 26, "#d8b040"), rr(8, 42, 16, 1, "#d8b040"), rr(b.armL.x - 1, 28, 4, 1, "#d8b040"), rr(b.armR.x, 28, 4, 1, "#d8b040"), rr(13, 16, 6, 2, "#d8b040"));
      break;
    case 8:
      shirt.push(...paint(b.torso, linen), rr(b.armL.x - 1, 16, 4, 4, linen), rr(b.armR.x, 16, 4, 4, linen), rr(11, 21, 10, 7, cc));
      for (let y = 22; y < 27; y += 2) detail.push(rr(15, y, 1, 1, "#e6dcc8"), rr(16, y + 1, 1, 1, "#e6dcc8"));
      detail.push(rr(13, 16, 6, 1, s));
      break;
    default:
      shirt.push(...paint(b.torso, linen), ...long(linen, 22), rr(11, 18, 10, 18, cc));
      detail.push(rr(12, 16, 1, 2, cc), rr(19, 16, 1, 2, cc), rr(11, 25, 10, 1, cdk), rr(b.armL.x, 21, 3, 1, shade(linen, 0.8)), rr(b.armR.x, 21, 3, 1, shade(linen, 0.8)));
  }
  const shirtShadow = rr(a.sex === "m" ? 21 : 20, 17, 1, 10, cdk);
  out.push(...group(shirt, shade(cc, 0.45)), ...(a.shirt === UNCLOTHED_STYLE ? [] : [shirtShadow]), ...detail);
  // Hands visible below sleeves
  out.push(rr(b.armL.x, 28, 3, 2, skin.texture === "cyber" ? "#9aa4ae" : s), rr(b.armR.x, 28, 3, 2, s));

  // Face
  const glow = a.eyes.startsWith("brilho") || a.eyes === "ciano";
  const brow = race === "golem" || race === "gargula" ? shade(s, 0.55) : hd;
  if (a.expression === "sonolento") out.push(rr(13, 9, 2, 1, glow ? eye : "#f4f4f4"), rr(17, 9, 2, 1, glow ? eye : "#f4f4f4"), rr(14, 9, 1, 1, eye), rr(17, 9, 1, 1, eye), rr(13, 8, 2, 1, sd), rr(17, 8, 2, 1, sd));
  else out.push(rr(13, 8, 2, 2, glow ? eye : "#f4f4f4"), rr(17, 8, 2, 2, glow ? eye : "#f4f4f4"), ...(glow ? [] : [rr(14, 8, 1, 2, eye), rr(17, 8, 1, 2, eye)]));
  if (glow) out.push(rr(12, 7, 8, 4, eye, 0.18));
  if (a.expression === "bravo") out.push(...px([[13, 6], [14, 7], [18, 6], [17, 7]], brow));
  else if (a.expression === "surpreso") out.push(rr(13, 5, 2, 1, brow), rr(17, 5, 2, 1, brow));
  else if (a.expression === "serio") out.push(rr(13, 7, 2, 1, brow), rr(17, 7, 2, 1, brow));
  else out.push(rr(13, 6, 2, 1, brow), rr(17, 6, 2, 1, brow));
  const mouth = shade(s, 0.55);
  const m: Record<string, R[]> = {
    neutro: [rr(15, 11, 2, 1, mouth)],
    sorriso: [rr(14, 11, 1, 1, mouth), rr(15, 12, 2, 1, mouth), rr(17, 11, 1, 1, mouth)],
    serio: [rr(14, 12, 4, 1, mouth)],
    bravo: [rr(14, 12, 4, 1, mouth), rr(14, 11, 1, 1, mouth), rr(17, 11, 1, 1, mouth)],
    surpreso: [rr(15, 11, 2, 2, "#3a1a1a")],
    sonolento: [rr(15, 12, 1, 1, mouth)],
  };
  out.push(...(m[a.expression] ?? m["neutro"] ?? []));
  out.push(rr(16, 10, 1, 1, sd));
  if (race === "orc" || race === "goblin") out.push(rr(14, 12, 1, 1, "#f0ead0"), rr(17, 12, 1, 1, "#f0ead0"));
  if (race === "vampiro") out.push(rr(15, 12, 1, 1, "#ffffff"), rr(16, 12, 1, 1, "#ffffff"));
  if (race === "draconato") out.push(...group([rr(12, 2, 1, 2, "#d8cfb0"), rr(19, 2, 1, 2, "#d8cfb0"), rr(11, 1, 1, 1, "#d8cfb0"), rr(20, 1, 1, 1, "#d8cfb0")], "#5a5040"));
  if (race === "gargula") out.push(...group([rr(12, 2, 1, 2, shade(s, 0.7)), rr(19, 2, 1, 2, shade(s, 0.7))], so));

  // Hair (hood covers it)
  const hs = a.hairStyle;
  const base = [rr(10, 3, 12, 3, hair), rr(10, 6, 1, 3, hair), rr(21, 6, 1, 3, hair)];
  const hairParts: R[] = [];
  if (hs === 1 || hs === 2 || hs === 3 || hs === 4 || hs === 5 || hs === 7) hairParts.push(...base);
  if (hs === 2) hairParts.push(...px([[11, 2], [13, 1], [13, 2], [16, 1], [16, 2], [19, 2], [20, 2]], hair));
  if (hs === 3) hairParts.push(rr(11, 6, 7, 1, hair));
  if (hs === 4) hairParts.push(rr(14, 0, 4, 3, hair));
  if (hs === 5) hairParts.push(rr(21, 7, 2, 10, hair));
  if (hs === 6) hairParts.push(rr(10, 3, 12, 3, hair), rr(9, 5, 2, 14, hair), rr(21, 5, 2, 14, hair), rr(11, 6, 3, 1, hair));
  if (hs === 7) hairParts.push(rr(21, 7, 2, 16, hair));
  if (hs === 8) hairParts.push(rr(14, 0, 4, 6, hair));
  if (a.shirt !== 6 && hairParts.length) {
    out.push(...group(hairParts, shade(hair, 0.45)), rr(12, 4, 6, 1, shade(hair, 1.25)));
    if (hs === 7) for (let y = 9; y < 23; y += 3) out.push(rr(21, y, 2, 1, hd));
  }
  if (a.shirt === 6) out.push(...group([rr(10, 2, 12, 4, cc), rr(10, 6, 2, 9, cc), rr(20, 6, 2, 9, cc)], shade(cc, 0.45)), rr(12, 5, 8, 1, cdk));
  return out.filter((p) => p.w > 0 && p.h > 0 && p.c !== "#00000000");
}

