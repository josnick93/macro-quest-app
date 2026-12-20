import { describe, expect, it } from "vitest";
import app from "../App.tsx?raw";
import { APP_ROUTES, isAppRoute } from "./routes";

describe("rutas de la app", () => {
  it("son las mismas que en App.tsx (si falta una, recargarla en producción daría un 404)", () => {
    const welcome = /const WELCOME = "([^"]+)"/.exec(app)![1]!;
    const inRouter = [...app.matchAll(/<Route path=(?:"([^"]+)"|\{WELCOME\})/g)].map((m) => m[1] ?? welcome).filter((p) => p !== "*");
    expect(inRouter.length).toBeGreaterThan(5);
    expect([...APP_ROUTES].sort()).toEqual(inRouter.sort());
  });

  it("admite barra final y mayúsculas, y nada más", () => {
    expect(isAppRoute("/")).toBe(true);
    expect(isAppRoute("/progreso")).toBe(true);
    expect(isAppRoute("/progreso/")).toBe(true);
    expect(isAppRoute("/Progreso")).toBe(true);
    for (const path of ["/no-existe", "/progreso/x", "/guia", "/index.html"]) expect(isAppRoute(path)).toBe(false);
  });
});
