import { BASIC_PREFIX } from "./basicFoods";
import type { Food, MealType } from "./types";

/** Con menos recientes que esto, Añadir completa la lista con alimentos comunes. */
export const MIN_RECENTS = 5;

const MAIN = [
  "pechuga-de-pollo",
  "arroz-blanco-cocido",
  "pasta-cocida",
  "huevo",
  "pan-blanco-barra",
  "tomate",
  "aceite-de-oliva",
  "lentejas-cocidas",
  "lechuga",
  "merluza",
  "tortilla-de-patatas-casera",
  "manzana",
];
const LIGHT = [
  "leche-semidesnatada",
  "pan-blanco-barra",
  "platano",
  "huevo",
  "yogur-natural",
  "copos-de-avena",
  "aceite-de-oliva",
  "jamon-serrano",
  "manzana",
  "galletas-tipo-maria",
  "almendras",
  "zumo-de-naranja",
];

export const STARTER_IDS = { main: MAIN, light: LIGHT };

/** Básicos comunes para quien aún no tiene historial, según la comida. Vacío en cuanto hay recientes de sobra. */
export function starterFoods(meal: MealType, recents: Food[], basics: Food[]): Food[] {
  if (recents.length >= MIN_RECENTS) return [];
  const byId = new Map(basics.map((f) => [f.id, f]));
  const seen = new Set(recents.map((f) => f.id));
  return (meal === "comida" || meal === "cena" ? MAIN : LIGHT)
    .map((id) => byId.get(BASIC_PREFIX + id))
    .filter((f): f is Food => !!f && !seen.has(f.id));
}
