/**
 * Rutas de la app (las de App.tsx). Las comparte el worker: solo estas abren index.html; cualquier otra dirección que no
 * sea un archivo responde con un 404 de verdad. Una ruta nueva en App.tsx hay que añadirla aquí (lo comprueba un test).
 */
export const APP_ROUTES = ["/", "/anadir", "/recetas", "/progreso", "/perfil", "/ficha", "/bienvenida"];

/** Como el router: sin distinguir mayúsculas y con o sin barra final. */
export function isAppRoute(pathname: string): boolean {
  const path = pathname.length > 1 && pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return APP_ROUTES.includes(path.toLowerCase());
}
