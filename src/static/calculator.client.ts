import type { Activity, Goal, Sex } from "@/lib/types";
import { defaultRate } from "@/lib/goals";
import { calculate, fmt, inputError, macroShare, type CalcInput } from "./calculator";

/** Formulario de /calculadora. Todo se calcula aquí: no se envía ni se guarda nada. */

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const form = $<HTMLFormElement>("#datos");
const errorText = $("#error");
const result = $("#resultado");
const rate = $<HTMLInputElement>("#ritmo");
const rateField = $("#campo-ritmo");

const number = (name: string): number | undefined => {
  const n = parseFloat(String(new FormData(form).get(name) ?? "").replace(",", "."));
  return Number.isNaN(n) ? undefined : n;
};
const goal = () => $<HTMLInputElement>("input[name=objetivo]:checked").value as Goal;

function read(): CalcInput {
  const data = new FormData(form);
  const height = number("altura");
  return {
    sex: (data.get("sexo") as Sex | null) ?? null,
    age: number("edad"),
    // Quien escribe 1,78 piensa en metros.
    heightCm: height !== undefined && height < 3 ? Math.round(height * 100) : height,
    weightKg: number("peso"),
    activity: (data.get("actividad") as Activity | "") || null,
    goal: goal(),
    rateKgWeek: goal() === "mantener" ? undefined : Number(rate.value),
    bodyFatPct: number("grasa-corporal"),
    proteinPerKg: number("proteina"),
    fatPct: number("grasa"),
  };
}

/** Ya se ha calculado una vez: desde entonces cualquier cambio se ve al momento. */
let calculated = false;
/** El ritmo lo ha movido la persona; si no, sigue al recomendado para su peso y objetivo. */
let ownRate = false;

/** Hasta el 1 % del peso por semana para perder y el 0,5 % para ganar: más rápido, la app ya avisa de que no compensa. */
function setRate() {
  const weight = number("peso") ?? 0;
  rate.max = String(Math.max(0.1, (Math.floor((weight * (goal() === "perder" ? 1 : 0.5)) / 5) * 5) / 100));
  if (!ownRate) rate.value = String(defaultRate(goal(), weight));
}

function update(): boolean {
  setRate();
  const input = read();
  const error = inputError(input);
  errorText.hidden = !error;
  errorText.textContent = error ?? "";
  result.classList.toggle("anterior", !!error);
  const r = error ? null : calculate(input);
  if (!r) return false;

  calculated = true;
  result.hidden = false;
  const { targets: t } = r;
  const text = (id: string, value: string) => ($(`#${id}`).textContent = value);
  text("basal", fmt(t.bmr));
  text("gasto", fmt(t.tdee));
  text("kcal", fmt(t.kcal));
  for (const s of r.scenarios) text(`kcal-${s.goal}`, fmt(s.targets.kcal));
  const share = macroShare(t);
  for (const key of ["protein", "carbs", "fat"] as const) {
    text(key, `${fmt(t[key])} g`);
    text(`${key}-pct`, `${share[key]} %`);
  }
  rateField.hidden = input.goal === "mantener";
  text("ritmo-texto", `${fmt(input.rateKgWeek ?? 0, 2)} kg por semana (${fmt(((input.rateKgWeek ?? 0) / input.weightKg!) * 100, 2)} % de tu peso)`);
  $("#avisos").replaceChildren(
    ...r.warnings.map((w) => {
      const li = document.createElement("li");
      li.textContent = w;
      return li;
    }),
  );
  $("#pasos").replaceChildren(
    ...r.steps.map((s) => {
      const row = document.createElement("tr");
      row.insertCell().textContent = s.label;
      const value = row.insertCell();
      value.className = "n";
      value.textContent = s.value;
      return row;
    }),
  );
  return true;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!update()) return errorText.scrollIntoView({ block: "center" });
  (document.activeElement as HTMLElement | null)?.blur(); // cierra el teclado del móvil
  result.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
form.addEventListener("input", () => {
  if (calculated) update();
});
$("#objetivos").addEventListener("change", () => {
  ownRate = false;
  update();
});
rate.addEventListener("input", () => {
  ownRate = true;
  update();
});
form.hidden = false;
