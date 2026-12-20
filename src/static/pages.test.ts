import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BASIC_FOODS } from "@/lib/basicFoods";
import { CANONICAL_ORIGIN } from "@/lib/domain";
import { APP_ROUTES } from "@/lib/routes";
import { fillSlots } from "./render";

const root = path.resolve(import.meta.dirname, "../..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const htmlIn = (dir: string) => readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".html"));

/** Páginas públicas con su dirección: las de public/ y las que genera Vite desde la raíz. */
const pages = [
  ...htmlIn("public").filter((f) => f !== "404.html").map((f) => ({ url: `/${f.slice(0, -5)}`, html: read(`public/${f}`) })),
  ...htmlIn(".").map((f) => ({ url: f === "index.html" ? "/" : `/${f.slice(0, -5)}`, html: fillSlots(read(f)) })),
];
const urls = pages.map((p) => p.url);

describe("páginas públicas", () => {
  it.each(pages)("$url tiene título, descripción y dirección canónica", ({ url, html }) => {
    const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? "";
    const description = /<meta name="description" content="([^"]+)"/.exec(html)?.[1] ?? "";
    expect(title).toContain("Macro Quest");
    expect(description.length).toBeGreaterThan(50);
    expect(description.length).toBeLessThanOrEqual(165);
    expect(html).toContain(`<link rel="canonical" href="${CANONICAL_ORIGIN}${url}" />`);
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it("están todas en el sitemap, y nada más", () => {
    const inSitemap = [...read("public/sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
    expect(inSitemap.sort()).toEqual([...urls].sort());
  });

  it("el service worker no las sustituye por la app", () => {
    const list = JSON.parse(/const PAGES = (\[[^\]]+\])/.exec(read("src/sw.template.js"))![1]!) as string[];
    expect(list.sort()).toEqual(urls.filter((u) => u !== "/").sort());
  });

  it("no hay enlaces internos rotos", () => {
    const known = new Set([...urls, ...APP_ROUTES, "/api/auth/login"]);
    const all = [...pages, { url: "/404", html: read("public/404.html") }];
    const broken = all.flatMap(({ url, html }) =>
      [...html.matchAll(/<a [^>]*href="(\/[^"#]*)/g)].filter((m) => !known.has(m[1]!)).map((m) => `${url} → ${m[1]}`),
    );
    expect(broken).toEqual([]);
  });

  it("la portada y la tabla de alimentos llevan el texto en el HTML, sin JavaScript", () => {
    const home = pages.find((p) => p.url === "/")!.html;
    expect(home).toContain("Cuenta calorías y macros como si fuera una partida");
    expect(home).toContain('href="/calculadora"');
    const foods = pages.find((p) => p.url === "/alimentos")!.html;
    expect(foods.match(/<tr data-q=/g)).toHaveLength(BASIC_FOODS.length);
    expect(foods).toContain("80 g de arroz crudo (292 kcal) se quedan en unos 225 g cocidos");
  });

  it("una marca mal escrita no pasa en silencio", () => {
    expect(() => fillSlots("<!--no-existe-->")).toThrow("no-existe");
    expect(fillSlots("<!-- comentario normal -->")).toBe("<!-- comentario normal -->");
  });
});
