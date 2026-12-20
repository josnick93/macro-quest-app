import type { Activity, Goal, Profile, Sex, Targets } from "@/lib/types";
import { ACTIVITY_FACTORS, calcBMR, calcTargets, calcTDEE, formulaTDEE, goalDeltaKcal, leanMassKg } from "@/lib/nutrition";
import { GOAL_LABELS, scenarios, targetWarnings, type Scenario } from "@/lib/goals";
import { basicsError, profileFromBasics, type Basics } from "@/lib/welcome";

/** Cuentas de la calculadora pública (/calculadora): las mismas funciones que usa la app, con los pasos a la vista. */

export const fmt = (n: number, digits = 0) => n.toLocaleString("es-ES", { maximumFractionDigits: digits });

export interface CalcInput extends Basics {
  goal: Goal;
  /** Opcionales: vacío = lo que usa la app por defecto. */
  bodyFatPct?: number | undefined;
  rateKgWeek?: number | undefined;
  proteinPerKg?: number | undefined;
  fatPct?: number | undefined;
}

const OPTIONAL = {
  bodyFatPct: { min: 3, max: 60, label: "El % de grasa corporal" },
  rateKgWeek: { min: 0.05, max: 2, label: "El ritmo" },
  proteinPerKg: { min: 0.8, max: 3.5, label: "La proteína por kilo" },
  fatPct: { min: 10, max: 60, label: "El % de grasa de la dieta" },
} as const;

/** Primer problema de los datos, o null si se puede calcular. */
export function inputError(input: CalcInput): string | null {
  const basics = basicsError(input);
  if (basics) return basics;
  for (const key of Object.keys(OPTIONAL) as (keyof typeof OPTIONAL)[]) {
    const v = input[key];
    const { min, max, label } = OPTIONAL[key];
    if (v !== undefined && (v < min || v > max)) return `${label} debe estar entre ${fmt(min, 2)} y ${fmt(max, 2)}.`;
  }
  return null;
}

export interface Step {
  label: string;
  value: string;
}

export interface CalcResult {
  targets: Targets;
  scenarios: Scenario[];
  warnings: string[];
  /** Las cuentas con los números de la persona. */
  steps: Step[];
}

export function toProfile(input: CalcInput): Profile | null {
  if (inputError(input)) return null;
  const p = profileFromBasics(input, input.goal)!;
  for (const key of Object.keys(OPTIONAL) as (keyof typeof OPTIONAL)[]) {
    if (input[key] !== undefined) p[key] = input[key];
  }
  return p;
}

export function calculate(input: CalcInput): CalcResult | null {
  const p = toProfile(input);
  if (!p) return null;
  const t = calcTargets(p);
  const delta = goalDeltaKcal(p);
  const lean = leanMassKg(p);
  const proteinKcal = t.protein * 4;
  const steps: Step[] = [
    lean !== null
      ? { label: `Metabolismo basal (Katch-McArdle): 370 + 21,6 × ${fmt(lean, 1)} kg de masa magra`, value: `${fmt(calcBMR(p))} kcal` }
      : {
          label: `Metabolismo basal (Mifflin-St Jeor): 10 × ${fmt(p.weightKg, 1)} + 6,25 × ${fmt(p.heightCm, 1)} − 5 × ${fmt(p.age)} ${p.sex === "hombre" ? "+ 5" : "− 161"}`,
          value: `${fmt(calcBMR(p))} kcal`,
        },
    { label: `Gasto diario: ${fmt(calcBMR(p))} × ${fmt(ACTIVITY_FACTORS[p.activity], 3)} por actividad`, value: `${fmt(calcTDEE(p))} kcal` },
    ...(p.goal === "mantener"
      ? []
      : [
          {
            label: `${GOAL_LABELS[p.goal]}: ${fmt(p.rateKgWeek, 2)} kg por semana × 7700 ÷ 7`,
            value: `${delta < 0 ? "−" : "+"}${fmt(Math.abs(delta))} kcal`,
          },
        ]),
    { label: p.goal === "mantener" ? "Objetivo diario: comer lo que gastas" : "Objetivo diario", value: `${fmt(t.kcal)} kcal` },
    { label: `Proteína: ${fmt(p.proteinPerKg, 2)} g × ${fmt(p.weightKg, 1)} kg (${fmt(proteinKcal)} kcal)`, value: `${fmt(t.protein)} g` },
    { label: `Grasa: ${fmt(p.fatPct)} % de las calorías ÷ 9 kcal por gramo`, value: `${fmt(t.fat)} g` },
    { label: "Hidratos: las calorías que quedan ÷ 4 kcal por gramo", value: `${fmt(t.carbs)} g` },
  ];
  return { targets: t, scenarios: scenarios(p), warnings: targetWarnings(p), steps };
}

/** Porcentaje de las calorías que aporta cada macro (suma 100 salvo redondeos). */
export function macroShare(t: Targets): { protein: number; carbs: number; fat: number } {
  const total = t.protein * 4 + t.carbs * 4 + t.fat * 9 || 1;
  const pct = (kcal: number) => Math.round((kcal / total) * 100);
  return { protein: pct(t.protein * 4), carbs: pct(t.carbs * 4), fat: pct(t.fat * 9) };
}

// ---------- tabla de referencia (se genera al compilar) ----------

const TABLE_ACTIVITIES: [Activity, string][] = [["sedentario", "Sedentaria"], ["ligero", "Ligera"], ["moderado", "Moderada"], ["alto", "Alta"]];
const TABLE_ROWS: { sex: Sex; title: string; heightCm: number; weights: number[] }[] = [
  { sex: "mujer", title: "Mujer de 30 años y 165 cm", heightCm: 165, weights: [50, 60, 70, 80, 90] },
  { sex: "hombre", title: "Hombre de 30 años y 178 cm", heightCm: 178, weights: [60, 70, 80, 90, 100] },
];

/** Calorías de mantenimiento orientativas por peso y actividad. */
export function maintenanceTables(): string {
  return TABLE_ROWS.map(({ sex, title, heightCm, weights }) => {
    const head = TABLE_ACTIVITIES.map(([, label]) => `<th scope="col" class="n">${label}</th>`).join("");
    const body = weights.map((weightKg) => {
      const cells = TABLE_ACTIVITIES.map(([activity]) => {
        const p = profileFromBasics({ sex, age: 30, heightCm, weightKg, activity }, "mantener")!;
        return `<td class="n">${fmt(Math.round(formulaTDEE(p) / 10) * 10)}</td>`;
      });
      return `<tr><th scope="row">${weightKg} kg</th>${cells.join("")}</tr>`;
    });
    return `<table><caption>${title}</caption><thead><tr><th scope="col">Peso</th>${head}</tr></thead><tbody>${body.join("")}</tbody></table>`;
  }).join("\n");
}
