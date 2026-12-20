import { BASIC_CATEGORIES, BASIC_CATEGORY, BASIC_FOODS, BASIC_PREFIX, type BasicCategory } from "@/lib/basicFoods";
import { normalizeText } from "@/lib/foods";
import type { Food } from "@/lib/types";

/** HTML de la tabla pública de alimentos (/alimentos). Se genera al compilar con los mismos básicos que usa la app. */

const NO_DATA = "–";
export const num = (n: number | undefined, digits = 1) => (n === undefined ? NO_DATA : n.toLocaleString("es-ES", { maximumFractionDigits: digits }));
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const categoryId = (c: BasicCategory) => normalizeText(c).replace(/[^a-z]+/g, "-");

/** Las columnas marcadas solo caben en pantallas anchas. */
const COLUMNS: { label: string; title: string; value: (f: Food) => number | undefined; wide?: boolean }[] = [
  { label: "kcal", title: "Kilocalorías", value: (f) => f.per100g.kcal },
  { label: "Prot.", title: "Proteína (g)", value: (f) => f.per100g.protein },
  { label: "Hidr.", title: "Hidratos de carbono sin fibra (g)", value: (f) => f.per100g.carbs },
  { label: "Grasa", title: "Grasa (g)", value: (f) => f.per100g.fat },
  { label: "Fibra", title: "Fibra (g)", value: (f) => f.per100g.fiber, wide: true },
  { label: "Azúc.", title: "Azúcares (g)", value: (f) => f.per100g.sugar, wide: true },
  { label: "Satur.", title: "Grasa saturada (g)", value: (f) => f.per100g.satFat, wide: true },
  { label: "Sal", title: "Sal (g)", value: (f) => f.per100g.salt, wide: true },
];

const HEAD = `<thead><tr><th scope="col">Alimento (100 g)</th>${COLUMNS.map(
  (c) => `<th scope="col" class="n${c.wide ? " w" : ""}"><abbr title="${c.title}">${c.label}</abbr></th>`,
).join("")}</tr></thead>`;

/** "1 rebanada (30 g): 81 kcal" de la primera ración habitual. */
function servingText(f: Food): string {
  const s = f.servings?.[0];
  if (!s) return "";
  const label = /\(.*\)$/.test(s.label) ? `${s.label}, ${num(s.grams)} g` : `${s.label} (${num(s.grams)} g)`;
  return `<small>${esc(label)}: ${num((f.per100g.kcal * s.grams) / 100, 0)} kcal</small>`;
}

/** `data-q`: texto en el que busca la página; `data-v`: los números con los que ordena (ver foodTable.client.ts). */
function row(f: Food): string {
  const values = COLUMNS.slice(0, 5).map((c) => c.value(f) ?? "");
  const q = normalizeText(`${f.name} ${BASIC_CATEGORY.get(f.id)}`);
  const cells = COLUMNS.map((c) => `<td class="n${c.wide ? " w" : ""}">${num(c.value(f))}</td>`).join("");
  return `<tr data-q="${esc(q)}" data-v="${values.join(",")}"><th scope="row">${esc(f.name)}${servingText(f)}</th>${cells}</tr>`;
}

const table = (body: string) => `<table>${HEAD}<tbody>${body}</tbody></table>`;

export const categoryIndex = () => BASIC_CATEGORIES.map((c) => `<a href="#${categoryId(c)}">${esc(c)}</a>`).join(" · ");

/** Una tabla por categoría, y otra vacía donde la página pone el listado cuando se ordena por un valor. */
export function foodTables(): string {
  const byCategory = BASIC_CATEGORIES.map((c) => {
    const foods = BASIC_FOODS.filter((f) => BASIC_CATEGORY.get(f.id) === c).sort((a, b) => a.name.localeCompare(b.name, "es"));
    return `<section id="${categoryId(c)}" data-categoria><h2>${esc(c)}</h2>${table(foods.map(row).join("\n"))}</section>`;
  });
  return `<section id="ordenados" hidden><h2></h2>${table("")}</section>\n${byCategory.join("\n")}`;
}

/** Básico por su id sin prefijo; falla al compilar si se renombra. */
export function basic(id: string): Food {
  const food = BASIC_FOODS.find((f) => f.id === BASIC_PREFIX + id);
  if (!food) throw new Error(`No existe el alimento básico «${id}»`);
  return food;
}

const KCAL_IDS = [
  "aceite-de-oliva", "almendras", "chocolate-negro-70", "galletas-tipo-maria", "queso-curado", "pan-blanco-barra", "huevo", "arroz-blanco-cocido",
  "pechuga-de-pollo", "platano", "patata-cocida", "yogur-natural", "manzana", "fresas", "tomate",
];

/** Cuántos gramos de cada alimento suman 100 kcal, de menos a más. */
export function kcalEquivalents(kcal = 100): string {
  const rows = KCAL_IDS.map(basic)
    .map((f) => ({ f, grams: (kcal / f.per100g.kcal) * 100 }))
    .sort((a, b) => a.grams - b.grams)
    .map(({ f, grams }) => `<tr><td>${esc(f.name)}</td><td class="n">${num(grams, 0)} g</td></tr>`);
  return `<table><thead><tr><th scope="col">Alimento</th><th scope="col" class="n">${kcal} kcal son</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
}

const PROTEIN_IDS = [
  "atun-al-natural-lata-escurrido", "merluza", "pechuga-de-pollo", "skyr-natural", "queso-fresco-batido-0", "jamon-serrano", "tofu-firme", "huevo",
  "lentejas-cocidas", "leche-semidesnatada", "garbanzos-cocidos", "pan-integral", "almendras",
];

/** Cuánto hay que comer para llegar a 20 g de proteína y con cuántas kcal viene, de menos a más kcal. */
export function proteinEquivalents(protein = 20): string {
  const rows = PROTEIN_IDS.map(basic)
    .map((f) => ({ f, grams: (protein / f.per100g.protein) * 100 }))
    .map((x) => ({ ...x, kcal: (x.grams * x.f.per100g.kcal) / 100 }))
    .sort((a, b) => a.kcal - b.kcal)
    .map(({ f, grams, kcal }) => `<tr><td>${esc(f.name)}</td><td class="n">${num(grams, 0)} g</td><td class="n">${num(kcal, 0)}</td></tr>`);
  return `<table><thead><tr><th scope="col">Alimento</th><th scope="col" class="n">${protein} g de proteína</th><th scope="col" class="n">kcal</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
}
