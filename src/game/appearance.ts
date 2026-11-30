// Character appearance options and race rules. Keep in sync with create_character (SQL).
export type Sex = "m" | "f";
export type Texture = "none" | "stone" | "orc" | "scales" | "fur" | "cyber";
type Swatch = { id: string; name: string; hex: string };
type Skin = Swatch & { texture: Texture };

const HUMAN_TEX: Texture = "none";
export const SKINS: readonly Skin[] = [
  { id: "pele1", name: "Clara", hex: "#f3d2b3", texture: HUMAN_TEX },
  { id: "pele2", name: "Rosada", hex: "#e7b896", texture: HUMAN_TEX },
  { id: "pele3", name: "Morena clara", hex: "#c99068", texture: HUMAN_TEX },
  { id: "pele4", name: "Morena", hex: "#a46b45", texture: HUMAN_TEX },
  { id: "pele5", name: "Escura", hex: "#7a4a2e", texture: HUMAN_TEX },
  { id: "pele6", name: "Muito escura", hex: "#4f2f1e", texture: HUMAN_TEX },
  { id: "palido", name: "Pálido cadavérico", hex: "#e4e1ea", texture: "none" },
  { id: "goblin_verde", name: "Verde goblin", hex: "#7fa24a", texture: "orc" },
  { id: "orc_verde", name: "Verde orc", hex: "#5f8a3c", texture: "orc" },
  { id: "orc_oliva", name: "Oliva", hex: "#7c8048", texture: "orc" },
  { id: "orc_cinza", name: "Cinza orc", hex: "#7d8478", texture: "orc" },
  { id: "granito", name: "Granito", hex: "#9a9690", texture: "stone" },
  { id: "basalto", name: "Basalto", hex: "#4d4f55", texture: "stone" },
  { id: "arenito", name: "Arenito", hex: "#b8935f", texture: "stone" },
  { id: "musgo", name: "Pedra com musgo", hex: "#76866a", texture: "stone" },
  { id: "escama_vermelha", name: "Escama rubra", hex: "#a8443a", texture: "scales" },
  { id: "escama_bronze", name: "Escama bronze", hex: "#a87a3c", texture: "scales" },
  { id: "escama_verde", name: "Escama esmeralda", hex: "#3f8a5a", texture: "scales" },
  { id: "escama_azul", name: "Escama safira", hex: "#3d6aa8", texture: "scales" },
  { id: "noite_cinza", name: "Cinza noturno", hex: "#6b6f82", texture: "none" },
  { id: "noite_violeta", name: "Violeta noturno", hex: "#6a5a86", texture: "none" },
  { id: "noite_azul", name: "Azul noturno", hex: "#4f5f86", texture: "none" },
  { id: "mar_azul", name: "Azul marinho", hex: "#5d9ab0", texture: "scales" },
  { id: "mar_verde", name: "Verde marinho", hex: "#5aa08a", texture: "scales" },
  { id: "perolado", name: "Perolado", hex: "#f4eee0", texture: "none" },
  { id: "dourado", name: "Dourado", hex: "#e3c07a", texture: "none" },
  { id: "lilas", name: "Lilás", hex: "#d6b8e6", texture: "none" },
  { id: "pelo_marrom", name: "Pelagem marrom", hex: "#8a5a36", texture: "fur" },
  { id: "pelo_cinza", name: "Pelagem cinza", hex: "#8c8a86", texture: "fur" },
  { id: "pelo_dourado", name: "Pelagem dourada", hex: "#c0904a", texture: "fur" },
  { id: "ciborgue1", name: "Clara com implantes", hex: "#efcdb0", texture: "cyber" },
  { id: "ciborgue2", name: "Morena com implantes", hex: "#b07a52", texture: "cyber" },
  { id: "ciborgue3", name: "Escura com implantes", hex: "#5e3a24", texture: "cyber" },
  { id: "ciborgue_cromo", name: "Cromo total", hex: "#a9b4bf", texture: "cyber" },
];

export const HAIR_COLORS: readonly Swatch[] = [
  { id: "preto", name: "Preto", hex: "#1f1a1c" },
  { id: "castanho", name: "Castanho", hex: "#5a3a22" },
  { id: "loiro", name: "Loiro", hex: "#d8b65a" },
  { id: "ruivo", name: "Ruivo", hex: "#a8441f" },
  { id: "branco", name: "Branco", hex: "#e8e6e0" },
  { id: "cinza", name: "Grisalho", hex: "#8e8e8e" },
  { id: "azul", name: "Azul", hex: "#3b5fbf" },
  { id: "rosa", name: "Rosa", hex: "#d873a8" },
  { id: "verde", name: "Verde", hex: "#3f9a5a" },
  { id: "musgo", name: "Musgo", hex: "#56703e" },
  { id: "liquen", name: "Líquen", hex: "#a3a86a" },
];

export const EYE_COLORS: readonly Swatch[] = [
  { id: "castanho", name: "Castanho", hex: "#5a3a22" },
  { id: "azul", name: "Azul", hex: "#3d7fd6" },
  { id: "verde", name: "Verde", hex: "#3f9a4a" },
  { id: "cinza", name: "Cinza", hex: "#8a96a0" },
  { id: "ambar", name: "Âmbar", hex: "#d89a2a" },
  { id: "vermelho", name: "Vermelho", hex: "#c8242a" },
  { id: "violeta", name: "Violeta", hex: "#8a4ad0" },
  { id: "brilho_azul", name: "Brilho azul", hex: "#6ae0ff" },
  { id: "brilho_ambar", name: "Brilho âmbar", hex: "#ffc040" },
  { id: "ciano", name: "Lente ciano", hex: "#20f0e0" },
];

export const CLOTH_COLORS: readonly Swatch[] = [
  { id: "couro", name: "Couro", hex: "#6e4528" },
  { id: "linho", name: "Linho", hex: "#d9cfb4" },
  { id: "branco", name: "Branco", hex: "#ecebe6" },
  { id: "preto", name: "Preto", hex: "#2a2628" },
  { id: "vinho", name: "Vinho", hex: "#7a2430" },
  { id: "floresta", name: "Floresta", hex: "#3f5e36" },
  { id: "oliva", name: "Oliva", hex: "#7a7a48" },
  { id: "marinho", name: "Marinho", hex: "#2e3f6e" },
  { id: "cinza", name: "Cinza", hex: "#6e6e72" },
  { id: "ocre", name: "Ocre", hex: "#b88a3a" },
  { id: "roxo", name: "Roxo real", hex: "#5a3478" },
  { id: "ferro", name: "Ferro", hex: "#8c939a" },
];

export const HAIR_STYLES = ["Careca", "Curto", "Espetado", "Franja", "Coque", "Rabo de cavalo", "Longo", "Trança", "Moicano"] as const;
export const EXPRESSIONS = [
  { id: "neutro", name: "Neutro" }, { id: "sorriso", name: "Sorriso" }, { id: "serio", name: "Sério" },
  { id: "bravo", name: "Bravo" }, { id: "surpreso", name: "Surpreso" }, { id: "sonolento", name: "Sonolento" },
] as const;
export const SHIRTS = ["Regata", "Camisa curta", "Camisa longa", "Túnica com cinto", "Colete de couro", "Gibão acolchoado", "Manto com capuz", "Robe de clérigo", "Corpete amarrado", "Avental de taverna", "Sem blusa / íntima"] as const;
export const PANTS = ["Bermuda", "Calça curta", "Calça longa", "Calça com joelheira", "Calça larga", "Saia curta", "Saia longa", "Calça listrada", "Bombacha", "Calça com cinto", "Roupa íntima"] as const;
export const BOOTS = ["Sandália", "Sapato simples", "Bota curta", "Bota cano médio", "Bota cano alto", "Bota dobrada", "Bota de pele", "Grevas de ferro", "Bota amarrada", "Botina com fivela", "Descalço"] as const;
export const UNCLOTHED_STYLE = 10;

const HUMAN_SKINS = ["pele1", "pele2", "pele3", "pele4", "pele5", "pele6"];
const NATURAL_HAIR = ["preto", "castanho", "loiro", "ruivo", "branco", "cinza", "azul", "rosa", "verde"];
const NATURAL_EYES = ["castanho", "azul", "verde", "cinza", "ambar", "vermelho", "violeta"];

type Rule = { skins: string[]; hair: string[]; eyes: string[] };
export const RACE_RULES: Record<string, Rule> = {
  vampiro: { skins: ["palido"], hair: NATURAL_HAIR, eyes: ["vermelho", "ambar", "violeta"] },
  goblin: { skins: ["goblin_verde"], hair: NATURAL_HAIR, eyes: ["ambar", "vermelho", "verde"] },
  orc: { skins: ["orc_verde", "orc_oliva", "orc_cinza"], hair: NATURAL_HAIR, eyes: NATURAL_EYES },
  golem: { skins: ["granito", "basalto", "arenito", "musgo"], hair: ["musgo", "liquen"], eyes: ["brilho_azul", "brilho_ambar", "vermelho"] },
  gargula: { skins: ["granito", "basalto", "arenito", "musgo"], hair: ["musgo", "liquen"], eyes: ["brilho_azul", "brilho_ambar", "vermelho"] },
  draconato: { skins: ["escama_vermelha", "escama_bronze", "escama_verde", "escama_azul"], hair: NATURAL_HAIR, eyes: ["ambar", "vermelho", "verde", "brilho_ambar"] },
  elfo_negro: { skins: ["noite_cinza", "noite_violeta", "noite_azul"], hair: ["branco", "cinza", "preto", "azul"], eyes: ["vermelho", "violeta", "ambar", "cinza"] },
  tritao: { skins: ["mar_azul", "mar_verde", ...HUMAN_SKINS], hair: NATURAL_HAIR, eyes: NATURAL_EYES },
  celestial: { skins: ["perolado", "dourado", ...HUMAN_SKINS], hair: NATURAL_HAIR, eyes: [...NATURAL_EYES, "brilho_ambar", "brilho_azul"] },
  fada: { skins: ["lilas", ...HUMAN_SKINS], hair: NATURAL_HAIR, eyes: [...NATURAL_EYES, "brilho_azul"] },
  homem_fera: { skins: ["pelo_marrom", "pelo_cinza", "pelo_dourado"], hair: NATURAL_HAIR, eyes: NATURAL_EYES },
  ciborgue: { skins: ["ciborgue1", "ciborgue2", "ciborgue3", "ciborgue_cromo"], hair: NATURAL_HAIR, eyes: [...NATURAL_EYES, "ciano"] },
};
const DEFAULT_RULE: Rule = { skins: HUMAN_SKINS, hair: NATURAL_HAIR, eyes: NATURAL_EYES };
export const rulesFor = (race: string): Rule => RACE_RULES[race] ?? DEFAULT_RULE;

export type Appearance = {
  sex: Sex; skin: string; hair: string; hairStyle: number; eyes: string; expression: string;
  shirt: number; shirtColor: string; pants: number; pantsColor: string; boots: number; bootsColor: string;
};

export function defaultAppearance(race: string, sex: Sex = "m"): Appearance {
  const r = rulesFor(race);
  return {
    sex, skin: r.skins[0] ?? "pele1", hair: r.hair[0] ?? "preto", hairStyle: race === "golem" ? 0 : sex === "f" ? 6 : 1,
    eyes: r.eyes[0] ?? "castanho", expression: "neutro",
    shirt: 4, shirtColor: "couro", pants: 2, pantsColor: "couro", boots: 3, bootsColor: "couro",
  };
}

const inRange = (n: unknown, max: number) => typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= max;
const cloth = (id: unknown) => CLOTH_COLORS.some((c) => c.id === id);

export function isValidAppearance(race: string, a: Partial<Appearance>): boolean {
  const r = rulesFor(race);
  return (a.sex === "m" || a.sex === "f") && r.skins.includes(a.skin ?? "") && r.hair.includes(a.hair ?? "") && r.eyes.includes(a.eyes ?? "")
    && inRange(a.hairStyle, HAIR_STYLES.length - 1) && EXPRESSIONS.some((e) => e.id === a.expression)
    && inRange(a.shirt, SHIRTS.length - 1) && inRange(a.pants, PANTS.length - 1) && inRange(a.boots, BOOTS.length - 1)
    && cloth(a.shirtColor) && cloth(a.pantsColor) && cloth(a.bootsColor);
}

/** Fills missing or race-invalid fields with valid defaults (old saves, race change). */
export function normalizeAppearance(race: string, raw: unknown): Appearance {
  const a = (raw && typeof raw === "object" ? raw : {}) as Partial<Appearance>;
  const d = defaultAppearance(race, a.sex === "f" ? "f" : "m");
  const r = rulesFor(race);
  const pick = <K extends keyof Appearance>(k: K, ok: (v: unknown) => boolean): Appearance[K] => (ok(a[k]) ? (a[k] as Appearance[K]) : d[k]);
  return {
    sex: d.sex,
    skin: pick("skin", (v) => r.skins.includes(v as string)),
    hair: pick("hair", (v) => r.hair.includes(v as string)),
    hairStyle: pick("hairStyle", (v) => inRange(v, HAIR_STYLES.length - 1)),
    eyes: pick("eyes", (v) => r.eyes.includes(v as string)),
    expression: pick("expression", (v) => EXPRESSIONS.some((e) => e.id === v)),
    shirt: pick("shirt", (v) => inRange(v, SHIRTS.length - 1)),
    shirtColor: pick("shirtColor", cloth),
    pants: pick("pants", (v) => inRange(v, PANTS.length - 1)),
    pantsColor: pick("pantsColor", cloth),
    boots: pick("boots", (v) => inRange(v, BOOTS.length - 1)),
    bootsColor: pick("bootsColor", cloth),
  };
}

export const hexOf = (list: readonly Swatch[], id: string) => list.find((s) => s.id === id)?.hex ?? "#888888";
export const skinOf = (id: string): Skin => SKINS.find((s) => s.id === id) ?? { id: "pele1", name: "Clara", hex: "#f3d2b3", texture: "none" };
