import { matchesQuery } from "@/lib/foods";

/** Buscador y orden de /alimentos sobre las filas que ya vienen en el HTML (ver foodTable.ts). Sin JavaScript se ve la tabla completa. */

interface Item {
  row: HTMLTableRowElement;
  /** Tabla de su categoría, para devolver la fila al quitar el orden. */
  home: HTMLElement;
  text: string;
  kcal: number;
  protein: number;
  fiber: number;
}

type Sort = { title: string; value: (i: Item) => number; asc?: boolean; note?: (i: Item) => string };

const ratio = (i: Item) => (i.protein / i.kcal) * 100;
const fmt = (n: number) => n.toLocaleString("es-ES", { maximumFractionDigits: 1 });

const SORTS: Record<string, Sort> = {
  "kcal-menos": { title: "De menos a más calorías", value: (i) => i.kcal, asc: true },
  "kcal-mas": { title: "De más a menos calorías", value: (i) => i.kcal },
  proteina: { title: "De más a menos proteína", value: (i) => i.protein },
  "proteina-kcal": { title: "Más proteína por caloría", value: ratio, note: (i) => `${fmt(ratio(i))} g de proteína por 100 kcal` },
  fibra: { title: "De más a menos fibra", value: (i) => i.fiber, note: (i) => `${fmt(i.fiber)} g de fibra` },
};

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const form = $<HTMLFormElement>("#buscador");
const query = $<HTMLInputElement>("#buscar");
const order = $<HTMLSelectElement>("#orden");
const status = $("#resumen");
const empty = $("#sin-resultados");
const sorted = $("#ordenados");
const sortedTitle = sorted.querySelector("h2")!;
const sortedBody = sorted.querySelector("tbody")!;
const sections = [...document.querySelectorAll<HTMLElement>("[data-categoria]")];

const items: Item[] = [...document.querySelectorAll<HTMLTableRowElement>("tr[data-q]")].map((row) => {
  const [kcal, protein, , , fiber] = row.dataset.v!.split(",").map(parseFloat);
  return { row, home: row.parentElement!, text: row.dataset.q!, kcal: kcal!, protein: protein!, fiber: fiber || 0 };
});

function sortRows() {
  const sort = SORTS[order.value];
  for (const i of items) i.row.querySelector(".nota")?.remove();
  if (!sort) {
    for (const i of items) i.home.append(i.row);
  } else {
    const list = [...items].sort((a, b) => (sort.value(b) - sort.value(a)) * (sort.asc ? -1 : 1));
    for (const i of list) {
      if (sort.note) {
        const note = document.createElement("small");
        note.className = "nota";
        note.textContent = sort.note(i);
        i.row.cells[0]!.append(note);
      }
      sortedBody.append(i.row);
    }
    sortedTitle.textContent = sort.title;
  }
  filterRows();
}

function filterRows() {
  const q = query.value.trim();
  let shown = 0;
  for (const i of items) {
    i.row.hidden = q !== "" && !matchesQuery({ name: i.text }, q);
    if (!i.row.hidden) shown++;
  }
  const bySort = order.value in SORTS;
  for (const s of sections) s.hidden = bySort || !s.querySelector("tr[data-q]:not([hidden])");
  sorted.hidden = !bySort || shown === 0;
  empty.hidden = shown > 0;
  status.textContent = `${shown} ${shown === 1 ? "alimento" : "alimentos"}`;
}

query.addEventListener("input", filterRows);
order.addEventListener("change", sortRows);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  query.blur(); // en el móvil, «Buscar» en el teclado lo cierra para ver el resultado
});
form.hidden = false;
// Al volver atrás el navegador puede restaurar lo que había en el formulario.
sortRows();
