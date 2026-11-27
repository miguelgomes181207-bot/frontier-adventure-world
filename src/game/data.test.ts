import { describe, expect, it } from "vitest";
import { cartTotal, STARTING_GOLD } from "./data";
describe("loja inicial", () => {
  it("soma os preços", () => expect(cartTotal(["espada", "couro"])).toBe(85));
  it("ouro inicial é 100", () => expect(STARTING_GOLD).toBe(100));
});
