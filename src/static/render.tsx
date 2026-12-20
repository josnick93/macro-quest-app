import { renderToStaticMarkup } from "react-dom/server";
import { BASIC_FOODS } from "@/lib/basicFoods";
import { LoginPage } from "@/pages/LoginPage";
import { maintenanceTables } from "./calculator";
import { basic, categoryIndex, foodTables, kcalEquivalents, num, proteinEquivalents } from "./foodTable";

/**
 * Texto de las páginas públicas que sale del código de la app. Al compilar (vite.config.ts) sustituye a las marcas
 * `<!--nombre-->` de index.html, calculadora.html y alimentos.html: así está en el HTML, sin depender de JavaScript, y no hay
 * dos versiones que mantener.
 */
const RICE_G = 80;
const riceKcal = () => (basic("arroz-blanco-crudo").per100g.kcal * RICE_G) / 100;

const SLOTS: Record<string, () => string> = {
  // `portada` se oculta si el dispositivo ya tiene cuenta (index.html); React la sustituye al arrancar.
  portada: () => `<div class="portada">${renderToStaticMarkup(<LoginPage offline={false} onRetry={() => {}} />)}</div>`,
  "tablas-mantenimiento": maintenanceTables,
  "n-alimentos": () => String(BASIC_FOODS.length),
  "indice-categorias": categoryIndex,
  "tabla-alimentos": foodTables,
  "equivalencias-kcal": () => kcalEquivalents(),
  "equivalencias-proteina": () => proteinEquivalents(),
  "arroz-kcal": () => num(riceKcal(), 0),
  "arroz-cocido": () => num(Math.round((riceKcal() / basic("arroz-blanco-cocido").per100g.kcal) * 20) * 5, 0),
};

/** Rellena las marcas. Los comentarios normales llevan espacios; una marca desconocida es una errata y para la compilación. */
export const fillSlots = (html: string): string =>
  html.replace(/<!--([a-z0-9-]+)-->/g, (_, name: string) => {
    const slot = SLOTS[name];
    if (!slot) throw new Error(`Marca desconocida en el HTML: ${name}`);
    return slot();
  });
