import { describe, expect, it } from "vitest";
import { calculate, inputError, macroShare, maintenanceTables, type CalcInput } from "./calculator";

const HOMBRE: CalcInput = { sex: "hombre", age: 30, heightCm: 180, weightKg: 80, activity: "moderado", goal: "perder" };

describe("calculadora pública", () => {
  it("da lo mismo que el ejemplo de la guía (80 kg, 0,5 kg por semana)", () => {
    const r = calculate({ ...HOMBRE, rateKgWeek: 0.5 })!;
    expect(r.targets).toEqual({ bmr: 1780, tdee: 2759, kcal: 2209, protein: 160, carbs: 254, fat: 61 });
    expect(r.steps.map((s) => s.value)).toEqual(["1780 kcal", "2759 kcal", "−550 kcal", "2209 kcal", "160 g", "61 g", "254 g"]);
    expect(r.steps[0]!.label).toContain("10 × 80 + 6,25 × 180 − 5 × 30 + 5");
    expect(r.warnings).toEqual([]);
  });

  it("sin ritmo usa el recomendado, y compara los tres objetivos", () => {
    const r = calculate(HOMBRE)!;
    expect(r.scenarios.map((s) => [s.goal, s.rateKgWeek, s.active])).toEqual([
      ["perder", 0.4, true],
      ["mantener", 0, false],
      ["ganar", 0.2, false],
    ]);
    expect(r.scenarios[0]!.targets).toEqual(r.targets);
  });

  it("con % de grasa usa la masa magra", () => {
    const r = calculate({ ...HOMBRE, bodyFatPct: 20 })!;
    expect(r.targets.bmr).toBe(Math.round(370 + 21.6 * 64));
    expect(r.steps[0]!.label).toContain("64 kg de masa magra");
  });

  it("avisa de un plan demasiado bajo sin bloquear el resultado", () => {
    const r = calculate({ sex: "mujer", age: 30, heightCm: 160, weightKg: 55, activity: "sedentario", goal: "perder", rateKgWeek: 0.8 })!;
    expect(r.targets.kcal).toBeLessThan(1200);
    expect(r.warnings.length).toBeGreaterThan(0);
  });

  it("no calcula con datos que faltan o no son creíbles", () => {
    expect(calculate({ ...HOMBRE, age: undefined })).toBeNull();
    expect(inputError({ ...HOMBRE, weightKg: 800 })).toBe("El peso debe estar entre 30 y 300.");
    expect(inputError({ ...HOMBRE, fatPct: 5 })).toBe("El % de grasa de la dieta debe estar entre 10 y 60.");
    expect(inputError({ ...HOMBRE, proteinPerKg: 9 })).toBe("La proteína por kilo debe estar entre 0,8 y 3,5.");
    expect(inputError(HOMBRE)).toBeNull();
  });

  it("el reparto en porcentaje suma 100", () => {
    const s = macroShare(calculate(HOMBRE)!.targets);
    expect(Math.abs(s.protein + s.carbs + s.fat - 100)).toBeLessThanOrEqual(1);
  });

  it("la tabla de mantenimiento sale de las mismas fórmulas", () => {
    const html = maintenanceTables();
    // Mujer, 60 kg, 165 cm, 30 años: 1320,25 de basal × 1,55 = 2046 → 2050.
    expect(html).toContain('<th scope="row">60 kg</th><td class="n">1580</td><td class="n">1820</td><td class="n">2050</td>');
    expect(html.match(/<tr>/g)).toHaveLength(12);
  });
});
