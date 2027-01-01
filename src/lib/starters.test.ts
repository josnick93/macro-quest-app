import { describe, expect, it } from "vitest";
import { BASIC_FOODS } from "./basicFoods";
import { MIN_RECENTS, STARTER_IDS, starterFoods } from "./starters";

describe("alimentos para empezar", () => {
  it("todos existen en los básicos y tienen una ración para el «+»", () => {
    const byId = new Map(BASIC_FOODS.map((f) => [f.id, f]));
    for (const id of [...STARTER_IDS.main, ...STARTER_IDS.light]) expect(byId.get(`base:${id}`)?.servings?.length, id).toBeGreaterThan(0);
  });
  it("cambian según la comida", () => {
    expect(starterFoods("comida", [], BASIC_FOODS)[0]!.name).toContain("pollo");
    expect(starterFoods("desayuno", [], BASIC_FOODS)[0]!.name).toContain("Leche");
  });
  it("no repiten lo ya registrado y desaparecen con historial", () => {
    const egg = BASIC_FOODS.find((f) => f.id === "base:huevo")!;
    expect(starterFoods("cena", [egg], BASIC_FOODS)).not.toContain(egg);
    expect(starterFoods("cena", BASIC_FOODS.slice(0, MIN_RECENTS), BASIC_FOODS)).toEqual([]);
  });
});
