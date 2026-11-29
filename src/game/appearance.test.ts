import { describe, expect, it } from "vitest";
import { BOOTS, PANTS, SHIRTS, defaultAppearance, isValidAppearance, normalizeAppearance, rulesFor, skinOf } from "./appearance";
import { RACES } from "./data";
describe("criação da aparência", () => {
  it("oferece dez blusas para ambos os sexos", () => { expect(SHIRTS).toHaveLength(10); for (const sex of ["m", "f"] as const) for (let shirt=0; shirt<10; shirt++) expect(isValidAppearance("humano", { ...defaultAppearance("humano", sex), shirt })).toBe(true); });
  it("oferece dez calças", () => { expect(PANTS).toHaveLength(10); expect(isValidAppearance("humano", { ...defaultAppearance("humano"), pants: 9 })).toBe(true); expect(isValidAppearance("humano", { ...defaultAppearance("humano"), pants: 10 })).toBe(false); });
  it("oferece dez botas", () => { expect(BOOTS).toHaveLength(10); expect(isValidAppearance("humano", { ...defaultAppearance("humano"), boots: 9 })).toBe(true); expect(isValidAppearance("humano", { ...defaultAppearance("humano"), boots: 10 })).toBe(false); });
  it("trava a pele do vampiro como pálida", () => { expect(rulesFor("vampiro").skins).toEqual(["palido"]); expect(isValidAppearance("vampiro", { ...defaultAppearance("vampiro"), skin: "pele1" })).toBe(false); });
  it("trava a pele do goblin como verde", () => { expect(rulesFor("goblin").skins).toEqual(["goblin_verde"]); expect(isValidAppearance("goblin", { ...defaultAppearance("goblin"), skin: "pele1" })).toBe(false); });
  it("golem usa quatro cores de pedra, não pele humana", () => { expect(rulesFor("golem").skins).toEqual(["granito","basalto","arenito","musgo"]); expect(isValidAppearance("golem", { ...defaultAppearance("golem"), skin: "pele1" })).toBe(false); });
  it("distingue pedra, orc, implantes e humano", () => { expect(skinOf("granito").texture).toBe("stone"); expect(skinOf("orc_verde").texture).toBe("orc"); expect(skinOf("ciborgue1").texture).toBe("cyber"); expect(skinOf("pele1").texture).toBe("none"); });
  it("preserva roupas e cores ao mudar a raça, corrigindo pele incompatível", () => { const a=normalizeAppearance("golem", { ...defaultAppearance("humano"), shirt: 9, shirtColor: "vinho" }); expect(a.skin).toBe("granito"); expect(a.shirt).toBe(9); expect(a.shirtColor).toBe("vinho"); });
  it("aceita escolhas padrão das dezoito raças e ambos os sexos", () => { for (const race of RACES) for (const sex of ["m","f"] as const) expect(isValidAppearance(race.id, defaultAppearance(race.id,sex))).toBe(true); });
  it("permite recolorir blusa, calça e botas independentemente", () => { expect(isValidAppearance("humano", { ...defaultAppearance("humano"), shirtColor: "vinho", pantsColor: "preto", bootsColor: "ferro" })).toBe(true); expect(isValidAppearance("humano", { ...defaultAppearance("humano"), bootsColor: "inventado" })).toBe(false); });
});
